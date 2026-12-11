// Machinery Rulebook page: the list of provisions and a search box.
// The page and the assistant's actions call App.page, so both read the same data.
import { Provisions } from "./provisions.js";
import { Rules } from "./rules.js";

/**
 * Runs the rulebook page. One instance, App.page, exists per page.
 */
export class App {
  /**
   * The page object shared by the page and site-actions.js.
   */
  static page = null;

  /**
   * Draw every provision on the page.
   */
  start() {
    const list = document.getElementById("provisions");
    for (const entry of Provisions.index()) {
      const item = document.createElement("article");
      item.id = `topic-${entry.id}`;
      const heading = document.createElement("h2");
      heading.textContent = `${entry.title} · ${entry.ref}`;
      const text = document.createElement("p");
      text.textContent = Provisions.TOPICS[entry.id].text;
      item.append(heading, text);
      list.append(item);
    }
  }

  /**
   * The topic ids, for the action schemas.
   *
   * :return: The ids.
   */
  topicIds() {
    return Provisions.topicIds();
  }

  /**
   * The index of topics and the source, for the assistant.
   *
   * :return: Plain JSON data.
   */
  getState() {
    return {ok: true, topics: Provisions.index(), source: Rules.SOURCE, note: document.getElementById("source-note").textContent.replace(/\s+/g, " ").trim()};
  }

  /**
   * Look up one provision.
   *
   * :param topic: The topic id.
   * :return: The provision or a refusal.
   */
  lookup(topic) {
    return Provisions.lookup(topic);
  }
}

App.page = new App();
App.page.start();
