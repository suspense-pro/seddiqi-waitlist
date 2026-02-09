import { getRefereshTokenResponse } from "@utils/sfcc-connector/config";
import { getCustomer, loginCustomer } from "@utils/sfcc-connector/dataService";
import { Customer } from "commerce-sdk";
import { TokenResponse } from "commerce-sdk/dist/helpers/slasClient";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { SessionCustomer } from "./next-auth";

const getCustomerProfile = async (customerId, accessToken) => {
  const salesforceProfile: Customer.ShopperCustomers.Customer = await getCustomer(customerId, accessToken);

  if (!salesforceProfile || salesforceProfile.isError) {
    return null;
  }

  return salesforceProfile.response;
};

const handleLogin = async (email, password) => {
  const salesforceLoginResponse: TokenResponse = await loginCustomer({
    userData: JSON.stringify({
      username: email,
      password: password,
    }),
    method: "POST",
  });

  if (!salesforceLoginResponse || salesforceLoginResponse.isError) {
    return null;
  }

  const customer = await getCustomerProfile(
    salesforceLoginResponse?.response?.customer_id,
    salesforceLoginResponse?.response?.access_token
  );

  if (!customer) {
    return null;
  }

  customer.tokenId = salesforceLoginResponse.response.id_token;
  customer.refreshToken = salesforceLoginResponse.response.refresh_token;
  customer.accessToken = salesforceLoginResponse.response.access_token;
  customer.accessTokenExpiry = Date.now() + salesforceLoginResponse.response.expires_in * 1000;

  return customer;
};

const handleRegistration = async (registrationPayload) => {
  const customer = await getCustomerProfile(
    registrationPayload.customer_id,
    registrationPayload.access_token
  );

  if (!customer) {
    return null;
  }

  customer.tokenId = registrationPayload.id_token;
  customer.refreshToken = registrationPayload.refresh_token;
  customer.accessToken = registrationPayload.access_token;
  customer.accessTokenExpiry = Date.now() + registrationPayload.expires_in * 1000;

  return customer;
};

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        registrationPayload: { label: "Registration Payload", type: "string" },
      },
      async authorize(credentials) {
        const registrationPayload = credentials?.registrationPayload
          ? JSON.parse(credentials.registrationPayload)
          : null;

        if (registrationPayload) {
          return await handleRegistration(registrationPayload);
        } else {
          return await handleLogin(credentials?.email, credentials?.password);
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      const isAccessTokenExpired = Date.now() > token?.customer?.["accessTokenExpiry"];

      // When logging in or registering
      if (user) {
        token.customer = user;
      }

      // When client calls useSession().update()
      token.customer = {
        ...(typeof token.customer === "object" && token.customer !== null ? token.customer : {}),
        ...(typeof session?.user === "object" && session.user !== null ? session.user : {}),
      };
      

      // Refresh token if expired
      if (isAccessTokenExpired) {
        const refreshToken = token?.customer?.["refreshToken"];
        const response = await getRefereshTokenResponse(refreshToken);
        const newAccessToken = response.access_token;

        (token.customer as SessionCustomer).accessToken = newAccessToken;
        (token.customer as SessionCustomer).accessTokenExpiry =
          Date.now() + response.expires_in * 1000;
      }

      return token;
    },

    async session({ session, token }) {
      // ✅ Always try to get latest customer data from SFCC
      const customer = token.customer as SessionCustomer;

      try {
        const updatedCustomer = await getCustomer(
          customer.customerId,
          customer.accessToken
        );

        if (updatedCustomer && !updatedCustomer.isError) {
          session.user = {
            ...updatedCustomer.response,
            tokenId: customer.tokenId,
            refreshToken: customer.refreshToken,
            accessToken: customer.accessToken,
            accessTokenExpiry: customer.accessTokenExpiry,
          };
        } else {
          session.user = customer;
        }
      } catch (error) {
        console.error("Error refreshing customer data:", error);
        session.user = customer;
      }

      return session;
    },
  },

  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
});

