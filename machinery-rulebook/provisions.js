// The Machinery Rulebook's provisions: short readings of Regulation (EU) 2023/1230,
// each with its article or annex point and the consolidated text on EUR-Lex. Built from
// rules.js, the same module the Machinery Readiness Desk uses.
import { Rules } from "./rules.js";

/**
 * Plain data and lookups for the rulebook. Nothing here touches a page, so the page and
 * the bridge frame share it.
 */
export class Provisions {
  /**
   * Provisions by topic id.
   */
  static TOPICS = {
    scope: {
      ref: "Article 2(1)",
      title: "What the Regulation covers",
      text: "It applies to machinery and to these related products: interchangeable equipment; safety components; lifting accessories; chains, ropes and webbing; removable mechanical transmission devices. It also applies to partly completed machinery.",
    },
    exclusions: {
      ref: "Article 2(2)",
      title: "What it excludes",
      text: "Article 2(2) points (a) to (q) exclude, among others: spare safety components supplied by the original manufacturer; fairground equipment; nuclear machinery; weapons; air, water and rail transport, except machinery mounted on them; motor vehicles within Regulation (EU) 2018/858, except machinery mounted on them; agricultural and forestry tractors and their parts and equipment within Regulation (EU) No 167/2013, except machinery mounted on those tractors; competition vehicles; seagoing vessels; military and police machinery; machinery for temporary laboratory research; mine winding gear; machinery for moving performers; listed electrical products such as domestic household appliances, audio and video, IT and ordinary office machinery (3D additive printers excepted), low-voltage switchgear and electric motors; and high-voltage switchgear and transformers.",
    },
    transmission_device: {
      ref: "Article 3(9)",
      title: "Removable mechanical transmission device",
      text: "A removable component for transmitting power between self-propelled machinery or a tractor and other machinery or related products by joining them at the first fixed bearing. When it is placed on the market with a guard, the device and the guard are to be regarded as one item.",
    },
    annex_i_part_a: {
      ref: "Annex I Part A",
      title: "High-risk categories that always need a notified body",
      text: Rules.KINDS.filter((kind) => kind.group === "annexA").map((kind) => `${kind.point}. ${kind.label}`).join("; ") + ".",
    },
    annex_i_part_b: {
      ref: "Annex I Part B",
      title: "Categories where Module A needs full harmonised standards",
      text: Rules.KINDS.filter((kind) => kind.group === "annexB").map((kind) => `${kind.point}. ${kind.label}`).join("; ") + ".",
    },
    procedures: {
      ref: "Article 25(2) to (4)",
      title: "Conformity assessment procedures",
      text: `Annex I Part A: only ${Rules.MODULES["B+C"]}; ${Rules.MODULES.H}; or ${Rules.MODULES.G}. Annex I Part B: ${Rules.MODULES.A} only where the product is built fully to harmonised standards or common specifications specific to that category, covering all relevant essential health and safety requirements; otherwise B+C, H or G. Not listed in Annex I: ${Rules.MODULES.A}. Notified bodies take the interests of SMEs into account when setting fees (Article 25(5)).`,
    },
    digital_instructions: {
      ref: "Article 10(7)",
      title: "Instructions in digital form",
      text: `${Rules.DIGITAL_DUTIES.join(" ")} Where the product is intended for, or can reasonably be expected to be used by, non-professional users, the safety information essential for putting it into service and using it safely is supplied on paper. Instructions are in a language easily understood by users, as determined by the Member State, and clearly indicate the product model they are for.`,
    },
    instructions_contents: {
      ref: "Annex III 1.7.4.2(1)",
      title: "Minimum contents of the instructions for use",
      text: Rules.INSTRUCTION_ITEMS.map((item) => `(${item.id}) ${item.text}`).join("; ") + ".",
    },
    non_professional_wording: {
      ref: "Annex III 1.7.4.1",
      title: "Drafting the instructions",
      text: "The instructions cover the intended use and any reasonably foreseeable misuse. Where the product may be used by non-professional operators, the wording and layout of the instructions are suited to them.",
    },
    sales_literature: {
      ref: "Annex III 1.7.5",
      title: "Sales literature",
      text: "Sales literature describing the product must not contradict the instructions as regards health and safety, and must give the same information on emissions.",
    },
    transitional: {
      ref: "Article 52",
      title: "Transitional provisions",
      text: "Member States shall not impede the making available on the market of products placed on the market in conformity with Directive 2006/42/EC before 20 January 2027. EC type-examination certificates issued under Article 12 of Directive 2006/42/EC remain valid until they expire.",
    },
    dates: {
      ref: "Article 54 (as corrected, OJ L 169, 4.7.2023)",
      title: "Dates of application",
      text: Rules.KEY_DATES.map((entry) => `${entry.date}: ${entry.what}`).join(" "),
    },
  };

  /**
   * Every topic id, for input schemas.
   *
   * :return: The ids.
   */
  static topicIds() {
    return Object.keys(Provisions.TOPICS);
  }

  /**
   * The list of topics with their references, without the texts.
   *
   * :return: The index.
   */
  static index() {
    return Object.entries(Provisions.TOPICS).map(([id, topic]) => ({id: id, ref: topic.ref, title: topic.title}));
  }

  /**
   * Look up one provision.
   *
   * :param topic: The topic id.
   * :return: The provision with its source, or a refusal.
   */
  static lookup(topic) {
    const entry = Provisions.TOPICS[topic];
    if (!entry || !Object.hasOwn(Provisions.TOPICS, topic)) {
      return Rules.refusal(`No topic "${topic}". Use one of: ${Provisions.topicIds().join(", ")}.`, "topic");
    }
    return {
      ok: true,
      topic: topic,
      ...entry,
      source: Rules.SOURCE.url,
      sourceTitle: Rules.SOURCE.title,
      note: "A short reading of the official text, not legal advice. The EUR-Lex text is authoritative.",
    };
  }
}
