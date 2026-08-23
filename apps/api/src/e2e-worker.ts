import { createKisanSahayakApp } from "./index";
import { InMemoryKisanSahayakRepository } from "./repository";

const repository = new InMemoryKisanSahayakRepository();
const app = createKisanSahayakApp({ repository });

export default {
  async fetch(request, bindings, executionContext) {
    const path = new URL(request.url).pathname;
    const apiRequest =
      path.startsWith("/v1/") ||
      path.startsWith("/webhooks/") ||
      ["/health", "/ready", "/openapi.json"].includes(path);
    if (apiRequest) {
      return app.fetch(request, bindings, executionContext);
    }
    return bindings.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
