import dotenv from "dotenv";
dotenv.config();

if (!process.env.PORT) {
  throw Error("PORT is not defined in environment variables");
}

if (!process.env.MONGO_URL) {
  throw Error("MONGO_URL is not defined in environment variables");
}

if (!process.env.JWT_SECRET) {
  throw Error("JWT_SECRET is not defined in environment variables");
}

if (!process.env.NODE_ENV) {
  throw Error("NODE_ENV is not defined in environment variables");
}

const config = {
  port: process.env.PORT,
  mongoUrl: process.env.MONGO_URL,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV,
};

export default config;
