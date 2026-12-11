// The reads this site shares with other agent sites, through its action bridge.
// The bridge frame has no page, so these use the data module only.
import { Provisions } from "../provisions.js";
import { Rules } from "../rules.js";

/**
 * Shares the rulebook's public entries with any agent site. They hold only what this
 * public page shows, so every site may read them.
 */
class BridgeActions {
  /**
   * Every site on the web: the entries are the public page's own text.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with register(definition).
   */
  static registerActions(actions) {
    actions.register(BridgeActions.indexAction());
    actions.register(BridgeActions.provisionAction());
  }

  /**
   * The shared read of the topic list.
   *
   * :return: The action definition.
   */
  static indexAction() {
    return {
      name: "list_topics",
      description: "List the rulebook's topics with their ids, article or annex references and the source. Changes nothing. Call it to pick the topic id for website_get_provision.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: BridgeActions.listTopics,
    };
  }

  /**
   * Return the topic index.
   *
   * :return: The index and source.
   */
  static listTopics() {
    return {ok: true, topics: Provisions.index(), source: Rules.SOURCE};
  }

  /**
   * The shared read of one provision.
   *
   * :return: The action definition.
   */
  static provisionAction() {
    return {
      name: "get_provision",
      description: "Read one provision of Regulation (EU) 2023/1230 by topic: its article or annex reference, a short reading of its text and the EUR-Lex source. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: {topic: {type: "string", enum: Provisions.topicIds(), description: "Topic id."}},
      },
      execute: BridgeActions.getProvision,
    };
  }

  /**
   * Look up a provision.
   *
   * :param args: The validated arguments.
   * :return: The provision or a refusal.
   */
  static getProvision(args) {
    return Provisions.lookup(args.topic);
  }
}

export const registerActions = BridgeActions.registerActions;
