import React from "react";
import Layout from "@components/layout";
import fetchStandardPageData from "@utils/cms/page/fetchStandardPageData";
import { GetServerSidePropsContext, InferGetServerSidePropsType } from "next";
import { getSession } from "next-auth/react";
import OrderReturnConfirmation from "@components/rendering/orderReturnConfirmation";

 const mockOrders = {
  "WY09485": {
    id: "WY09485",
    orderPlaced: "May 13, 2023",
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
  "WY09445": {
    id: "WY09445",
    orderPlaced: "May 13, 2023",
    status: "DELIVERED",
    type: "previous",
    products: [
      {
        id: "1",
        image: "/images/png/product_watch_02.png",
        brand: "MESSIKA",
        model: "Formula 1 Chronograph",
        reference: "7326745B",
        price: 40000,
        currency: "AED"
      },
      {
        id: "2",
        image: "/images/png/product_watch_03.png",
        brand: "CHOPARD",
        model: "Happy hearts bracelets",
        reference: "73543-Y78",
        price: 95960,
        currency: "AED",
        warrantyEndDate: "August 26, 2028"
      }
    ]
  }
};

 const mockReturnData = {
  selectedItems: ["1"],  
  returnReasons: {
    "1": "Product damaged"
  },
  returnOption: "STORE",
  selectedStore: {
    id: "1",
    name: "Messika - Mall of the Emirates"
  },
  selectedDate: {
    day: 6,
    month: 6,
    year: 2025
  },
  selectedTime: "13:45"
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
      returnData: mockReturnData,
    },
  };
}

export default function OrderReturnConfirmationPage({ 
  content,
  order,
  returnData
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return <OrderReturnConfirmation order={order} returnData={returnData} />;
}

OrderReturnConfirmationPage.Layout = Layout;

