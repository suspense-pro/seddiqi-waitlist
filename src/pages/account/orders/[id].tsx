import React from "react";
import Layout from "@components/layout";
import fetchStandardPageData from "@utils/cms/page/fetchStandardPageData";
import { GetServerSidePropsContext, InferGetServerSidePropsType } from "next";
import { getSession } from "next-auth/react";
import OrderDetails from "@components/rendering/orderDetails";

 const mockOrders = {
  "WY09485": {
    id: "WY09485",
    orderPlaced: "03 July 2025",
    status: "PENDING",
    type: "active",
    products: [
      {
        id: "1",
        image: "/images/png/product_watch_02.png",
        brand: "MESSIKA",
        model: "Formula 1 Chronograph",
        reference: "7326745B",
        price: 40000,
        currency: "AED",
        warrantyEndDate: "26 August, 2026"
      },
      {
        id: "2",
        image: "/images/png/product_watch_03.png",
        brand: "CHOPARD",
        model: "Happy hearts bracelets",
        reference: "73543-Y78",
        price: 95960,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  },
  "JC34512": {
    id: "JC34512",
    orderPlaced: "16 June 2025",
    status: "DELIVERED",
    type: "previous",
    products: [
      {
        id: "2",
        image: "/images/png/product_watch_02.png",
        brand: "MESSIKA",
        model: "Formula 1 Chronograph",
        reference: "73267458",
        price: 40000,
        currency: "AED",
        warrantyEndDate: "26 August, 2026"
      },
      {
        id: "3",
        image: "/images/png/product_watch_03.png",
        brand: "CHOPARD",
        model: "Happy hearts bracelets",
        reference: "73543-Y78",
        price: 95960,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  },
  "JN82946": {
    id: "JN82946",
    orderPlaced: "08 May 2025",
    status: "RETURNED",
    type: "returned",
    products: [
      {
        id: "4",
        image: "/images/png/product_watch_04.png",
        brand: "BVLGARI",
        model: "Serpenti Viper Ring",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "26 August, 2026"
      }
    ]
  },
  "WY09445": {
    id: "WY09445",
    orderPlaced: "08 January 2025",
    status: "RETURN COMPLETED",
    type: "returned",
    products: [
      {
        id: "6",
        image: "/images/png/product_watch_04.png",
        brand: "BVLGARI",
        model: "Serpenti Viper Ring",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  }
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession({ req: context.req });

  if (!session) {
    return {
      redirect: {
        destination: "/auth",
      },
    };
  }

  const orderId = context.params?.id as string;
  const order = mockOrders[orderId] || null;

  if (!order) {
    return {
      notFound: true,
    };
  }

  const data = await fetchStandardPageData(
    {
      content: {
        page: { key: "account" },
      },
    },
    context
  );

  return {
    props: {
      ...data,
      order,
    },
  };
}

export default function OrderDetailsPage({ 
  content,
  order 
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return <OrderDetails order={order} />;
}

OrderDetailsPage.Layout = Layout;

