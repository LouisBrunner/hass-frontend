import { describe, expect, it, vi } from "vitest";
import "../../../../src/components/ha-form/ha-form";
import type { HaForm } from "../../../../src/components/ha-form/ha-form";
import "../../../../src/panels/config/apps/app-view/config/supervisor-app-config";

vi.mock("../../../../src/components/ha-yaml-editor", () => ({}));

const findAll = (root: ParentNode, selector: string): Element[] => [
  ...root.querySelectorAll(selector),
  ...[...root.querySelectorAll("*")].flatMap((el) =>
    el.shadowRoot ? findAll(el.shadowRoot, selector) : []
  ),
];

describe("supervisor-app-config", () => {
  it("labels fields nested in two schema groups with their translation", async () => {
    const config = document.createElement("supervisor-app-config") as any;
    const translations = {
      en: {
        configuration: {
          hardening: {
            name: "Hardening",
            fields: {
              hsts: {
                name: "HSTS",
                fields: {
                  max_age: { name: "Max age", description: "Seconds to keep" },
                },
              },
            },
          },
        },
      },
    };
    config.addon = { translations };
    config._i18n = { language: "en" };

    const form = document.createElement("ha-form") as HaForm;
    form.data = {};
    form.computeLabel = config.computeLabel;
    form.computeHelper = config.computeHelper;
    form.schema = config._convertSchema(
      [
        {
          name: "hardening",
          type: "schema",
          schema: [
            {
              name: "hsts",
              type: "schema",
              schema: [{ name: "max_age", type: "integer" }],
            },
          ],
        },
      ],
      "en",
      translations
    );
    document.body.append(form);

    await vi.waitFor(
      () => {
        findAll(form.shadowRoot!, "ha-expansion-panel").forEach((panel) => {
          (panel as any).expanded = true;
        });
        const field = findAll(form.shadowRoot!, "ha-selector").find(
          (el) => (el as any).name === "max_age"
        ) as any;
        expect([field?.label, field?.helper]).toEqual([
          "Max age",
          "Seconds to keep",
        ]);
      },
      { timeout: 3000 }
    );
  });
});
