// Machinery Readiness Desk: the product check, the readiness list and the dated report.
// The page's own form and buttons, and the assistant (site-actions.js and site.js),
// call the same methods on App.page, so both follow one set of rules from rules.js.
import { Rules } from "./rules.js";

/**
 * Runs the desk page and keeps its state in page memory.
 *
 * One instance, App.page, exists per page. Operations check their whole input first,
 * refuse with {ok: false, reason, field} and then change nothing.
 */
export class App {
  /**
   * The page object shared by the page, site-actions.js and site.js.
   */
  static page = null;

  /**
   * A fixed date for tests, as YYYY-MM-DD, or null for the real clock.
   */
  static fixedToday = null;

  /**
   * Most products the readiness list holds.
   */
  static MAX_PRODUCTS = 20;

  /**
   * The partner site the assistant asks for the wording of articles.
   */
  static PARTNERS = [
    {name: "Machinery Rulebook", url: "https://machinery-rulebook.netlify.app/", offers: "The wording of the articles and annex points of Regulation (EU) 2023/1230 that this desk uses."},
  ];

  /**
   * Facts that only the page's HTML holds, by topic, with the id of the element.
   */
  static FACTS = {
    about: "about-note",
    privacy: "privacy-note",
    notAdvice: "advice-note",
  };

  /**
   * Set up an empty desk.
   */
  constructor() {
    this.products = [];
    this.nextProduct = 1;
    this.reports = [];
    this.version = 0;
    this.itemSelects = new Map();
  }

  /**
   * Today's date as YYYY-MM-DD, from the fixed date in tests or the real clock.
   *
   * :return: The date string.
   */
  static today() {
    return App.fixedToday ?? new Date().toISOString().slice(0, 10);
  }

  /**
   * Make an element with optional text and class.
   *
   * :param tag: The tag name.
   * :param text: The text content, or undefined.
   * :param className: The class name, or undefined.
   * :return: The element.
   */
  static element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) {
      node.textContent = text;
    }
    if (className) {
      node.className = className;
    }
    return node;
  }

  /**
   * Fill the page's controls and draw the empty lists.
   */
  start() {
    const kindSelect = document.getElementById("product-kind");
    const groups = {annexA: "Annex I Part A (notified body always)", annexB: "Annex I Part B", notListed: "Not listed in Annex I", partly: "Partly completed machinery", excluded: "Outside the Regulation (Article 2(2))"};
    for (const [group, title] of Object.entries(groups)) {
      const optgroup = App.element("optgroup");
      optgroup.setAttribute("label", title);
      for (const kind of Rules.KINDS.filter((entry) => entry.group === group)) {
        optgroup.append(new Option(kind.label, kind.id));
      }
      kindSelect.append(optgroup);
    }
    const list = document.getElementById("instruction-items");
    for (const item of Rules.INSTRUCTION_ITEMS) {
      const row = App.element("li");
      const label = App.element("label", `(${item.id}) ${item.text}`);
      const select = App.element("select");
      select.setAttribute("aria-label", `Item ${item.id}`);
      select.append(new Option("Missing", "missing"), new Option("Covered", "covered"), new Option("Not applicable", "na"));
      label.append(select);
      row.append(label);
      list.append(row);
      this.itemSelects.set(item.id, select);
    }
    const dates = document.getElementById("key-dates");
    for (const entry of Rules.KEY_DATES) {
      dates.append(App.element("li", `${entry.date}: ${entry.what} (${entry.ref})`));
    }
    document.getElementById("product-form").addEventListener("submit", this.onAdd.bind(this));
    document.getElementById("check-button").addEventListener("click", this.onCheck.bind(this));
    document.getElementById("report-form").addEventListener("submit", this.onReport.bind(this));
    this.render();
  }

  /**
   * Every product kind id, for the action schemas.
   *
   * :return: The ids.
   */
  kindIds() {
    return Rules.kindIds();
  }

  /**
   * The ids of products on the readiness list.
   *
   * :return: The ids.
   */
  productIds() {
    return this.products.map((product) => product.id);
  }

  /**
   * A copy of the page state for the assistant.
   *
   * :return: Plain JSON data.
   */
  getState() {
    const today = App.today();
    return JSON.parse(JSON.stringify({
      ok: true,
      today: today,
      appliesFrom: Rules.APPLIES_FROM,
      daysToApplication: Rules.daysToApplication(today),
      keyDates: Rules.KEY_DATES,
      productKinds: Rules.KINDS.map((kind) => ({id: kind.id, label: kind.label})),
      readinessList: this.products,
      version: this.version,
      reports: this.reports,
      pageFacts: this.pageFacts(),
      partners: App.PARTNERS,
      source: Rules.SOURCE,
    }));
  }

  /**
   * Read the facts that only the page's HTML holds.
   *
   * :return: Facts by topic.
   */
  pageFacts() {
    const facts = {};
    for (const [topic, id] of Object.entries(App.FACTS)) {
      facts[topic] = (document.getElementById(id)?.textContent ?? "").replace(/\s+/g, " ").trim();
    }
    return facts;
  }

  /**
   * Check the product fields shared by assess and add.
   *
   * :param args: The fields.
   * :return: A refusal, or null when they are fine.
   */
  static checkFlags(args) {
    for (const flag of ["fullyHarmonised", "placedBeforeApplication", "nonProfessionalUsers", "digitalInstructions"]) {
      if (args[flag] !== undefined && typeof args[flag] !== "boolean") {
        return Rules.refusal(`${flag} must be true or false.`, flag);
      }
    }
    return null;
  }

  /**
   * Assess one product without changing the page.
   *
   * :param args: kind and the optional flags.
   * :return: The assessment or a refusal.
   */
  assess(args) {
    return App.checkFlags(args) ?? Rules.assess(args);
  }

  /**
   * Check instructions coverage without changing the page.
   *
   * :param args: covered and notApplicable letter lists.
   * :return: The gap list or a refusal.
   */
  checkInstructions(args) {
    return Rules.checkInstructions(args.covered ?? [], args.notApplicable ?? []);
  }

  /**
   * Add a product with its assessment and instructions gaps to the readiness list.
   *
   * :param args: name, kind, flags, covered and notApplicable.
   * :return: The new entry and state, or a refusal.
   */
  addProduct(args) {
    const name = typeof args.name === "string" ? args.name.trim() : "";
    if (!name || name.length > 80) {
      return Rules.refusal("Give the product a name of 1 to 80 characters, such as a model name.", "name");
    }
    if (this.products.some((product) => product.name.toLowerCase() === name.toLowerCase())) {
      return Rules.refusal(`"${name}" is already on the readiness list.`, "name");
    }
    if (this.products.length >= App.MAX_PRODUCTS) {
      return Rules.refusal(`The list holds at most ${App.MAX_PRODUCTS} products. Remove one first.`, "name");
    }
    const assessment = this.assess(args);
    if (!assessment.ok) {
      return assessment;
    }
    const gaps = this.checkInstructions(args);
    if (!gaps.ok) {
      return gaps;
    }
    const entry = {
      id: `P${this.nextProduct}`,
      name: name,
      kind: assessment.kind,
      label: assessment.label,
      inScope: assessment.inScope,
      category: assessment.category,
      procedures: assessment.procedures,
      notifiedBody: assessment.notifiedBody,
      notes: assessment.notes,
      citations: assessment.citations,
      instructions: assessment.inScope ? {covered: gaps.covered, notApplicable: gaps.notApplicable, missing: gaps.missing.map((item) => item.item)} : null,
    };
    this.products.push(entry);
    this.nextProduct += 1;
    this.version += 1;
    this.render();
    return {ok: true, added: entry, state: this.getState()};
  }

  /**
   * Remove a product from the readiness list.
   *
   * :param id: The product id.
   * :return: The new state, or a refusal.
   */
  removeProduct(id) {
    const index = this.products.findIndex((product) => product.id === id);
    if (index < 0) {
      return Rules.refusal(`No product ${id} on the readiness list.`, "id");
    }
    const [removed] = this.products.splice(index, 1);
    this.version += 1;
    this.render();
    return {ok: true, removed: removed.id, state: this.getState()};
  }

  /**
   * Check a report request with the page's rules, changing nothing.
   *
   * :param args: title and expectedVersion.
   * :return: {ok: true, title, products} or a refusal.
   */
  checkReport(args) {
    const title = typeof args.title === "string" ? args.title.trim() : "";
    if (!title || title.length > 80) {
      return Rules.refusal("Give the report a title of 1 to 80 characters, such as a product line.", "title");
    }
    if (!this.products.length) {
      return Rules.refusal("The readiness list is empty. Add a product first.", "title");
    }
    if (args.expectedVersion !== this.version) {
      return Rules.refusal("The readiness list changed since it was read. Read it again before issuing the report.", "expectedVersion");
    }
    return {ok: true, title: title, products: this.products.map((product) => `${product.name}: ${product.category}`)};
  }

  /**
   * Issue the dated, numbered readiness report for the current list. It cannot be
   * changed afterwards; a new list needs a new report.
   *
   * :param args: title and expectedVersion.
   * :return: The report, or a refusal.
   */
  issueReport(args) {
    const check = this.checkReport(args);
    if (!check.ok) {
      return check;
    }
    const report = {
      id: `MR-${String(this.reports.length + 1).padStart(4, "0")}`,
      title: check.title,
      issuedOn: App.today(),
      appliesFrom: Rules.APPLIES_FROM,
      daysToApplication: Rules.daysToApplication(App.today()),
      products: this.products.map((product) => ({
        name: product.name,
        category: product.category,
        notifiedBody: product.notifiedBody,
        missingInstructionItems: product.instructions ? product.instructions.missing : [],
      })),
      source: Rules.SOURCE.url,
    };
    this.reports.push(report);
    this.version += 1;
    this.render();
    return {ok: true, report: report, version: this.version};
  }

  /**
   * Read the product form into arguments.
   *
   * :return: The arguments the operations take.
   */
  formArguments() {
    const covered = [];
    const notApplicable = [];
    for (const [letter, select] of this.itemSelects) {
      if (select.value === "covered") {
        covered.push(letter);
      } else if (select.value === "na") {
        notApplicable.push(letter);
      }
    }
    return {
      name: document.getElementById("product-name").value,
      kind: document.getElementById("product-kind").value,
      fullyHarmonised: document.getElementById("flag-harmonised").checked,
      placedBeforeApplication: document.getElementById("flag-before").checked,
      nonProfessionalUsers: document.getElementById("flag-consumers").checked,
      digitalInstructions: document.getElementById("flag-digital").checked,
      covered: covered,
      notApplicable: notApplicable,
    };
  }

  /**
   * Show a message in the form's status line.
   *
   * :param text: The message.
   */
  static say(text) {
    document.getElementById("form-status").textContent = text;
  }

  /**
   * Show the assessment for the form's product without adding it.
   */
  onCheck() {
    const result = this.assess(this.formArguments());
    const box = document.getElementById("check-result");
    box.replaceChildren();
    if (!result.ok) {
      App.say(result.reason);
      return;
    }
    App.say(`${result.label}: ${result.category}.`);
    box.append(App.element("h3", result.category));
    box.append(App.element("p", result.notifiedBody));
    const list = App.element("ul");
    for (const line of [...result.procedures, ...result.notes]) {
      list.append(App.element("li", line));
    }
    box.append(list, App.element("p", `Sources: ${result.citations.join(", ")}.`, "small"));
  }

  /**
   * Add the form's product to the readiness list.
   *
   * :param event: The submit event.
   */
  onAdd(event) {
    event.preventDefault();
    const result = this.addProduct(this.formArguments());
    App.say(result.ok ? `Added ${result.added.name} to the readiness list.` : result.reason);
  }

  /**
   * Issue the report from the page's own form.
   *
   * :param event: The submit event.
   */
  onReport(event) {
    event.preventDefault();
    const result = this.issueReport({title: document.getElementById("report-title").value, expectedVersion: this.version});
    document.getElementById("report-status").textContent = result.ok ? `Issued report ${result.report.id}.` : result.reason;
  }

  /**
   * Draw the readiness list and the reports.
   */
  render() {
    const days = Rules.daysToApplication(App.today());
    document.getElementById("countdown").textContent = days > 0
      ? `${days} days until the Regulation applies on 20 January 2027.`
      : "The Regulation applies since 20 January 2027.";
    const body = document.getElementById("readiness-rows");
    body.replaceChildren();
    for (const product of this.products) {
      const row = App.element("tr");
      const missing = product.instructions ? `${product.instructions.missing.length} of ${Rules.INSTRUCTION_ITEMS.length}` : "n/a";
      const remove = App.element("button", "Remove");
      remove.setAttribute("aria-label", `Remove ${product.name}`);
      remove.addEventListener("click", this.removeProduct.bind(this, product.id));
      const cell = App.element("td");
      cell.append(remove);
      row.append(App.element("td", product.name), App.element("td", product.category), App.element("td", product.notifiedBody.split(":")[0]), App.element("td", missing), cell);
      body.append(row);
    }
    document.getElementById("empty-list").hidden = this.products.length > 0;
    const reports = document.getElementById("reports");
    reports.replaceChildren();
    for (const report of this.reports) {
      const item = App.element("li");
      item.append(App.element("strong", `${report.id} · ${report.title} · ${report.issuedOn}`));
      const lines = App.element("ul");
      for (const product of report.products) {
        lines.append(App.element("li", `${product.name}: ${product.category}. Notified body: ${product.notifiedBody.split(":")[0]}. Missing instruction items: ${product.missingInstructionItems.join(", ") || "none"}.`));
      }
      item.append(lines);
      reports.append(item);
    }
  }
}

App.page = new App();
App.page.start();
