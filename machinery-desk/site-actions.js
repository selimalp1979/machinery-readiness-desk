// Registers the Machinery Readiness Desk's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>. Every action wraps a
// method of App.page, so the assistant and the page's own form share one set of rules.
import { App } from "./script.js";
import { Rules } from "./rules.js";

/**
 * The desk's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Flags that describe a product, shared by assess_product and add_product.
   */
  static FLAG_PROPERTIES = {
    fullyHarmonised: {type: "boolean", description: "True only if the visitor said the product is built fully to harmonised standards or common specifications specific to its category, covering all relevant requirements. Leave out if unknown."},
    placedBeforeApplication: {type: "boolean", description: "True if units were placed on the EU market under Directive 2006/42/EC before 20 January 2027."},
    nonProfessionalUsers: {type: "boolean", description: "True if non-professional users can be expected to use the product."},
    digitalInstructions: {type: "boolean", description: "True if the instructions will be supplied in digital form."},
  };

  /**
   * Letter lists for the instructions check.
   */
  static ITEM_PROPERTIES = {
    covered: {type: "array", maxItems: 24, items: {type: "string", enum: Rules.itemIds()}, description: "Letters a to x of Annex III 1.7.4.2(1) the visitor's instructions already cover."},
    notApplicable: {type: "array", maxItems: 24, items: {type: "string", enum: Rules.itemIds()}, description: "Letters a to x the visitor says do not apply to this product."},
  };

  /**
   * Register every action with the runtime.
   *
   * :param actions: The runtime registry facade with register(definition).
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.assessAction());
    actions.register(SiteActions.instructionsAction());
    actions.register(SiteActions.addProductAction());
    actions.register(SiteActions.removeProductAction());
    actions.register(SiteActions.issueReportAction());
  }

  /**
   * The read action for the page's data and state.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_desk_state",
      description: "Read today's date, days until the Regulation applies, the key dates, the product kinds with their ids, the visitor's readiness list with its version, issued reports, the page's notes and the source. Call it before answering about dates, kinds, the list or reports, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The state.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * The read action that assesses one product.
   *
   * :return: The action definition.
   */
  static assessAction() {
    return {
      name: "assess_product",
      description: "Work out with the site's rules whether Regulation (EU) 2023/1230 applies to one product kind, its Annex I category, the allowed conformity assessment modules, whether a notified body is needed, and duties from the flags given, each with its article. Changes nothing. Pick the kind id from website_get_desk_state; if no kind fits, say so and ask.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["kind"],
        properties: {
          kind: {type: "string", enum: App.page.kindIds(), description: "Product kind id from website_get_desk_state."},
          ...SiteActions.FLAG_PROPERTIES,
        },
      },
      execute: SiteActions.assess,
    };
  }

  /**
   * Assess a product through the page's own method.
   *
   * :param args: The validated arguments.
   * :return: The assessment or a refusal.
   */
  static assess(args) {
    return App.page.assess(args);
  }

  /**
   * The read action that lists missing instruction contents.
   *
   * :return: The action definition.
   */
  static instructionsAction() {
    return {
      name: "check_instructions",
      description: "List which of the 24 minimum contents of the instructions for use in Annex III 1.7.4.2(1), items a to x, are still missing, from the letters the visitor says are covered or not applicable. Changes nothing. Ask the visitor which items their manual covers; never assume one is covered.",
      effect: "read",
      inputSchema: {type: "object", additionalProperties: false, required: ["covered"], properties: {...SiteActions.ITEM_PROPERTIES}},
      execute: SiteActions.instructions,
    };
  }

  /**
   * Check instructions through the page's own method.
   *
   * :param args: The validated arguments.
   * :return: The gaps or a refusal.
   */
  static instructions(args) {
    return App.page.checkInstructions(args);
  }

  /**
   * The write action that adds a product to the readiness list.
   *
   * :return: The action definition.
   */
  static addProductAction() {
    return {
      name: "add_product",
      description: "Call it only when the visitor asks to add a product to their readiness list. Adds it with its assessment and missing instruction items, as the page's form does. The visitor can remove it on the page. Returns the entry and the new state with its version, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["name", "kind"],
        properties: {
          name: {type: "string", minLength: 1, maxLength: 80, description: "The product or model name the visitor gave."},
          kind: {type: "string", enum: App.page.kindIds(), description: "Product kind id from website_get_desk_state."},
          ...SiteActions.FLAG_PROPERTIES,
          ...SiteActions.ITEM_PROPERTIES,
        },
      },
      execute: SiteActions.addProduct,
    };
  }

  /**
   * Add a product through the page's own method.
   *
   * :param args: The validated arguments.
   * :return: The entry and state, or a refusal.
   */
  static addProduct(args) {
    return App.page.addProduct(args);
  }

  /**
   * The write action that removes a product.
   *
   * :return: The action definition.
   */
  static removeProductAction() {
    return {
      name: "remove_product",
      description: "Call it only when the visitor asks to remove a product from the readiness list, with its id from website_get_desk_state. Returns the new state, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {id: {type: "string", minLength: 2, maxLength: 6, description: "Product id such as P1, from website_get_desk_state."}},
      },
      execute: SiteActions.removeProduct,
    };
  }

  /**
   * Remove a product through the page's own method.
   *
   * :param args: The validated arguments.
   * :return: The state or a refusal.
   */
  static removeProduct(args) {
    return App.page.removeProduct(args.id);
  }

  /**
   * The irreversible action that issues the numbered report.
   *
   * :return: The action definition.
   */
  static issueReportAction() {
    return {
      name: "issue_report",
      description: "Issue the dated, numbered readiness report for the whole readiness list; it cannot be changed afterwards. Ask the visitor for a title first. In the turn you call it, first call website_get_desk_state and wait for its result: this needs its current version, and results from earlier turns are not kept. The browser asks the visitor to confirm. The site refuses a stale expectedVersion. Returns the report.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "expectedVersion"],
        properties: {
          title: {type: "string", minLength: 1, maxLength: 80, description: "The report title the visitor gave, such as a product line."},
          expectedVersion: {type: "integer", minimum: 0, description: "The latest version in this turn: from website_get_desk_state, or from a list change made after that read."},
        },
      },
      execute: SiteActions.issueReport,
    };
  }

  /**
   * Issue the report through the page's own method.
   *
   * :param args: The validated, confirmed arguments.
   * :return: The report or a refusal.
   */
  static issueReport(args) {
    return App.page.issueReport(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
