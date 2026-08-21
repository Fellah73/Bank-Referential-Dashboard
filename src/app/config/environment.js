const isDevelopment = process.env.NODE_ENV === "development";
const isTest = process.env.NODE_ENV === "test";

const config = {
  apiUrl:
    isDevelopment || isTest
      ? process.env.NEXT_PUBLIC_DEV_BACK_URL
      : process.env.NEXT_PUBLIC_PROD_BACK_URL,
};

export default config;