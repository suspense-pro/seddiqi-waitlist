import "../assets/styles/main.scss";
import "../assets/styles/globals.css";
import type { AppProps } from "next/app";
import { PropsWithChildren } from "react";
import { Head } from "@components/module";
import React from "react";
import LanguageProvider from "@contexts/languageContext";

import Router, { useRouter } from "next/router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

import ErrorPage from "next/error";
import WithVisualization from "@contexts/withVisualizationContext";
import { WithAppContext } from "@contexts/appContext";
import { WithCmsContext } from "@contexts/cmsContext";
import RouteLoader from "@components/module/routeLoader";
import { RolexProvider } from "@contexts/rolexContext";
import { SessionProvider } from "next-auth/react";
import { GeoProvider } from "@contexts/geoLocationContext";
import { SearchProvider } from "@contexts/searchContext";
import { DataDictionaryProvider } from "@contexts/dataDictionaryContext";
import RolexAdobeScript from "@components/module/rolex-adobe-script";

Router.events.on("routeChangeStart", () => NProgress.start());
Router.events.on("routeChangeComplete", () => NProgress.done());
Router.events.on("routeChangeError", () => NProgress.done());

interface NoopProps extends PropsWithChildren {}

const Noop = ({ children }: NoopProps) => <>{children}</>;

export default function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const Layout = (Component as any).Layout || Noop;

  if ((pageProps as any).statusCode) {
    return <ErrorPage statusCode={(pageProps as any).statusCode} />;
  }

  return (
    <>
      <DataDictionaryProvider>
        <LanguageProvider>
          <GeoProvider>
            <SessionProvider session={pageProps.session}>
              <RolexProvider>
                <Head />
                <WithAppContext value={(pageProps as any).context?.appContext}>
                  <WithVisualization>
                    <WithCmsContext
                      value={(pageProps as any).context?.cmsContext}
                    >
                      <RouteLoader />
                      <SearchProvider>
                        <Layout pageProps={pageProps}>
                          <RolexAdobeScript />
                          <Component {...pageProps} key={router.locale} />
                        </Layout>
                      </SearchProvider>
                    </WithCmsContext>
                  </WithVisualization>
                </WithAppContext>
              </RolexProvider>
            </SessionProvider>
          </GeoProvider>
        </LanguageProvider>
      </DataDictionaryProvider>
    </>
  );
}
