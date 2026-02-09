import React, { PropsWithChildren } from "react";
import { Header, Footer } from "@components/rendering";
import { HeaderProvider } from "@contexts/headerContext";

export interface LayoutProps extends PropsWithChildren {
  pageProps: any;
  children: any;
}

const Layout = ({ children, pageProps }: LayoutProps) => {
  let headerData = pageProps?.hierarchies?.pages?.find((data) =>
    data?.root?.key?.includes("headerNavigation")
  );
  const footerData = pageProps?.hierarchies?.pages?.find((data) =>
    data?.root?.key?.includes("footerNavigation")
  );
  return (
    <HeaderProvider headerData={{ ...headerData }}>
      <Header />
      <main className="mainClass">{children}</main>
      <Footer footerData={footerData} />
    </HeaderProvider>
  );
};

export default Layout;
