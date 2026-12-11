// Registers the Machinery Rulebook's reads with the agent runtime, for its own page.
import { App } from "./rulebook.js";

/**
 * The rulebook's page actions. Both only read.
 */
class SiteActions {
  /**
   * Register every action with the runtime.
   *
   * :param actions: The runtime registry facade with register(definition).
   */
  static registerActions(actions) {
    actions.register(SiteActions.indexAction());
    actions.register(SiteActions.provisionAction());
  }

  /**
   * The read action for the list of topics.
   *
   * :return: The action definition.
   */
  static indexAction() {
    return {
      name: "list_topics",
      description: "List the rulebook's topics with their ids, article or annex references and the source. Changes nothing. Call it to pick the topic id for website_get_provision.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: SiteActions.listTopics,
    };
  }

  /**
   * Return the topic index.
   *
   * :return: The index.
   */
  static listTopics() {
    return App.page.getState();
  }

  /**
   * The read action for one provision.
   *
   * :return: The action definition.
   */
  static provisionAction() {
    return {
      name: "get_provision",
      description: "Read one provision of Regulation (EU) 2023/1230 by topic: its article or annex reference, a short reading of its text and the EUR-Lex source. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: {topic: {type: "string", enum: App.page.topicIds(), description: "Topic id."}},
      },
      execute: SiteActions.getProvision,
    };
  }

  /**
   * Look up a provision through the page's own method.
   *
   * :param args: The validated arguments.
   * :return: The provision or a refusal.
   */
  static getProvision(args) {
    return App.page.lookup(args.topic);
  }
}

export const registerActions = SiteActions.registerActions;
