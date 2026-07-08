import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import router from "./routes";
import { logger } from "./lib/logger";
import { typeDefs } from "./graphql/typeDefs";
import { resolvers } from "./graphql/resolvers";
import { createContext } from "./graphql/context";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

const corsOptions: cors.CorsOptions = {
  origin: true,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export async function setupApollo(): Promise<void> {
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers: resolvers as Parameters<typeof ApolloServer>[0]["resolvers"],
    formatError: (formattedError) => {
      logger.warn({ error: formattedError }, "GraphQL error");
      return formattedError;
    },
  });

  await apolloServer.start();

  app.use(
    "/api/graphql",
    cors(corsOptions),
    express.json(),
    expressMiddleware(apolloServer, { context: createContext }),
  );

  logger.info("Apollo GraphQL server ready at /api/graphql");
}

export default app;
