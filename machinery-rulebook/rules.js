// The rules of Regulation (EU) 2023/1230 on machinery that this desk applies.
// Every fact here comes from the consolidated text 02023R1230-20260727 on EUR-Lex
// (read on 11 December 2026), with the article, annex and point it comes from.
// The page, the assistant and the partner rulebook all read this one module, so the
// manual form and the assistant give the same answer.

/**
 * Plain data and pure functions for the Machinery Regulation.
 *
 * Functions never throw on bad input: they return {ok: false, reason, field}.
 */
export class Rules {
  /**
   * The consolidated text these facts come from.
   */
  static SOURCE = {
    title: "Regulation (EU) 2023/1230 on machinery, consolidated text of 27 July 2026",
    celex: "02023R1230-20260727",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02023R1230-20260727",
    readOn: "2026-12-11",
  };

  /**
   * Dates of application, Article 54 as corrected by the corrigendum in OJ L 169 of
   * 4 July 2023, and Article 52.
   */
  static KEY_DATES = [
    {date: "2023-07-19", what: "Articles 6(7), 48 and 52 apply; Chapter VI (Articles 43 to 46) applies under Article 52.", ref: "Art. 54, Art. 52"},
    {date: "2024-01-20", what: "Articles 26 to 42 apply: notification of conformity assessment bodies (notified bodies).", ref: "Art. 54"},
    {date: "2024-07-20", what: "Articles 6(2) to (6), (8) and (11), Article 47 and Article 53(3) apply.", ref: "Art. 54"},
    {date: "2026-10-20", what: "Article 50(1) applies: Member States' rules on penalties.", ref: "Art. 54"},
    {date: "2027-01-20", what: "The Regulation applies in general and Directive 2006/42/EC is repealed. Products placed on the market in conformity with Directive 2006/42/EC before this date may still be made available.", ref: "Art. 54, Art. 52"},
  ];

  /**
   * The application date that most obligations hang on.
   */
  static APPLIES_FROM = "2027-01-20";

  /**
   * Conformity assessment modules and the annex that sets each one out (Article 25).
   */
  static MODULES = {
    A: "Module A: internal production control (Annex VI)",
    "B+C": "Module B: EU type-examination (Annex VII), followed by Module C: conformity to type based on internal production control (Annex VIII)",
    H: "Module H: conformity based on full quality assurance (Annex IX)",
    G: "Module G: conformity based on unit verification (Annex X)",
  };

  /**
   * The kinds of product a visitor can pick. group is annexA, annexB, notListed,
   * partly or excluded; point is the point in Annex I or the exclusion in Article 2(2).
   */
  static KINDS = [
    {id: "rmtd", group: "annexA", point: "1", label: "Removable mechanical transmission device (such as a PTO drive shaft), including its guard"},
    {id: "rmtd_guard", group: "annexA", point: "2", label: "Guard for a removable mechanical transmission device"},
    {id: "vehicle_servicing_lift", group: "annexA", point: "3", label: "Vehicle servicing lift"},
    {id: "cartridge_fixing", group: "annexA", point: "4", label: "Portable cartridge-operated fixing or other impact machinery"},
    {id: "ml_safety_component", group: "annexA", point: "5", label: "Safety component with fully or partially self-evolving behaviour using machine learning that ensures safety functions"},
    {id: "ml_embedded_system", group: "annexA", point: "6", label: "Machinery with an embedded machine-learning system that ensures safety functions (only that system)"},
    {id: "circular_saw", group: "annexB", point: "1", label: "Circular saw (single or multi-blade) for wood, similar materials or meat"},
    {id: "surface_planer", group: "annexB", point: "2", label: "Hand-fed surface planing machinery for woodworking"},
    {id: "thicknesser", group: "annexB", point: "3", label: "Thicknesser for one-side dressing (woodworking)"},
    {id: "band_saw", group: "annexB", point: "4", label: "Band-saw with manual loading or unloading"},
    {id: "combined_woodworking", group: "annexB", point: "5", label: "Combined machinery of the types in Annex I Part B points 1 to 4 and 7"},
    {id: "tenoning", group: "annexB", point: "6", label: "Hand-fed tenoning machinery"},
    {id: "spindle_moulder", group: "annexB", point: "7", label: "Hand-fed vertical spindle moulding machinery"},
    {id: "chainsaw", group: "annexB", point: "8", label: "Portable chainsaw for woodworking"},
    {id: "metal_press", group: "annexB", point: "9", label: "Press, including press-brake, for cold working of metals, manually loaded or unloaded, travel over 6 mm and speed over 30 mm/s"},
    {id: "plastics_moulding", group: "annexB", point: "10", label: "Injection or compression plastics-moulding machinery with manual loading or unloading"},
    {id: "rubber_moulding", group: "annexB", point: "11", label: "Injection or compression rubber-moulding machinery with manual loading or unloading"},
    {id: "underground", group: "annexB", point: "12", label: "Machinery for underground work: locomotives, brake-vans or hydraulic-powered roof supports"},
    {id: "refuse_truck", group: "annexB", point: "13", label: "Manually loaded household refuse truck with a compression mechanism"},
    {id: "person_lift", group: "annexB", point: "14", label: "Device for lifting persons, or persons and goods, with a hazard of falling from more than 3 m"},
    {id: "presence_detection", group: "annexB", point: "15", label: "Protective device designed to detect the presence of persons"},
    {id: "interlocking_guard", group: "annexB", point: "16", label: "Power-operated interlocking movable guard for the machinery in Annex I Part B points 9, 10 and 11"},
    {id: "safety_logic_unit", group: "annexB", point: "17", label: "Logic unit to ensure safety functions"},
    {id: "rops", group: "annexB", point: "18", label: "Roll-over protective structure (ROPS)"},
    {id: "fops", group: "annexB", point: "19", label: "Falling-object protective structure (FOPS)"},
    {id: "machinery_other", group: "notListed", point: "", label: "Other machinery not listed in Annex I (for example a tractor-mounted mower, a seed drill or a sprayer)"},
    {id: "interchangeable_equipment", group: "notListed", point: "", label: "Interchangeable equipment not listed in Annex I (for example an implement fitted to a tractor by the operator)"},
    {id: "safety_component_other", group: "notListed", point: "", label: "Safety component not listed in Annex I"},
    {id: "lifting_accessory", group: "notListed", point: "", label: "Lifting accessory"},
    {id: "chains_ropes_webbing", group: "notListed", point: "", label: "Chains, ropes or webbing"},
    {id: "partly_completed", group: "partly", point: "", label: "Partly completed machinery (to be incorporated into other machinery)"},
    {id: "tractor_167", group: "excluded", point: "(i)", label: "Agricultural or forestry tractor within the scope of Regulation (EU) No 167/2013"},
    {id: "motor_vehicle_2018_858", group: "excluded", point: "(g)", label: "Motor vehicle or trailer within the scope of Regulation (EU) 2018/858"},
    {id: "household_appliance", group: "excluded", point: "(p)", label: "Domestic household appliance intended for household use (electrical product)"},
    {id: "fairground", group: "excluded", point: "(b)", label: "Fairground or amusement park equipment"},
  ];

  /**
   * What Article 2(2) excludes, by point, in words close to the text.
   */
  static EXCLUSIONS = {
    "(b)": "fairground and amusement park equipment",
    "(g)": "motor vehicles and their trailers within Regulation (EU) 2018/858, except machinery mounted on them",
    "(i)": "agricultural and forestry tractors, and systems, components, separate technical units, parts and equipment designed for such tractors, within Regulation (EU) No 167/2013, except machinery mounted on those tractors",
    "(p)": "electrical and electronic products in the listed groups, such as domestic household appliances intended for household use, insofar as they are covered by Directive 2014/35/EU or 2014/53/EU",
  };

  /**
   * Annex III point 1.7.4.2(1): the minimum contents of the instructions for use,
   * "where applicable", by letter.
   */
  static INSTRUCTION_ITEMS = [
    {id: "a", text: "Business name and full address of the manufacturer and, where applicable, its authorised representative"},
    {id: "b", text: "Designation of the product as marked on it, except the serial number"},
    {id: "c", text: "The EU declaration of conformity, or the internet address or machine-readable code where it can be accessed"},
    {id: "d", text: "General description of the product"},
    {id: "e", text: "Drawings, diagrams, descriptions and explanations for use, maintenance and repair, and for checking correct functioning"},
    {id: "f", text: "Description of the workstations likely to be occupied by operators"},
    {id: "g", text: "Description of the intended use"},
    {id: "h", text: "Warnings about ways the product must not be used that experience has shown might occur"},
    {id: "i", text: "Assembly, installation and connection instructions, with drawings, means of attachment and the chassis or installation it is to be mounted on"},
    {id: "j", text: "Installation and assembly instructions for reducing noise or vibration"},
    {id: "k", text: "Instructions for putting into service and use and, if necessary, for training operators"},
    {id: "l", text: "Information about the residual risks"},
    {id: "m", text: "Protective measures the user must take, including personal protective equipment"},
    {id: "n", text: "Essential characteristics of tools that may be fitted"},
    {id: "o", text: "Conditions for stability during use, transport, assembly, dismantling, testing and foreseeable breakdowns"},
    {id: "p", text: "Safe transport, handling and storage, with the mass of the product and of parts transported separately"},
    {id: "q", text: "Operating method in case of accident or breakdown, and for safe unblocking"},
    {id: "r", text: "Adjustment and maintenance by the user, and preventive maintenance"},
    {id: "s", text: "Instructions for carrying out adjustment and maintenance safely, including protective measures"},
    {id: "t", text: "Specifications of spare parts where they affect the health and safety of operators"},
    {id: "u", text: "Airborne noise emission values (LpA at workstations, peak C-weighted value, LwA where LpA exceeds 80 dB(A)), with uncertainties and measurement conditions"},
    {id: "v", text: "Precautions and means for immediate and gentle rescue of persons, where needed"},
    {id: "w", text: "Information on non-ionising radiation, in particular for persons with implantable medical devices"},
    {id: "x", text: "Information on emissions of hazardous substances and on the capture or filtration devices"},
  ];

  /**
   * Article 10(7): the duties that come with instructions supplied in digital form.
   */
  static DIGITAL_DUTIES = [
    "Indicate on the product, its packaging or an accompanying document how to access the digital instructions (Art. 10(7)(a)).",
    "Offer them in a format that can be printed, downloaded and saved, also when they are embedded in the product's software (Art. 10(7)(b)).",
    "Keep them accessible online for the expected lifetime of the product and at least 10 years after it is placed on the market (Art. 10(7)(c)).",
    "Supply a paper copy free of charge within one month if the user asks for it at the time of purchase (Art. 10(7)).",
  ];

  /**
   * Find a kind by id.
   *
   * :param id: The kind id.
   * :return: The kind, or undefined.
   */
  static kind(id) {
    return Rules.KINDS.find((kind) => kind.id === id);
  }

  /**
   * Every kind id, for input schemas.
   *
   * :return: The list of ids.
   */
  static kindIds() {
    return Rules.KINDS.map((kind) => kind.id);
  }

  /**
   * Every instruction item letter, for input schemas.
   *
   * :return: The list of letters a to x.
   */
  static itemIds() {
    return Rules.INSTRUCTION_ITEMS.map((item) => item.id);
  }

  /**
   * A refusal in the runtime's shape.
   *
   * :param reason: Why the input was refused.
   * :param field: The field that caused it.
   * :return: The refusal.
   */
  static refusal(reason, field) {
    return {ok: false, reason: reason, field: field};
  }

  /**
   * Work out scope, Annex I category and conformity assessment procedure for a product.
   *
   * :param input: kind, plus optional booleans fullyHarmonised, placedBeforeApplication,
   *     nonProfessionalUsers and digitalInstructions.
   * :return: The assessment with its citations, or a refusal.
   */
  static assess(input) {
    const kind = Rules.kind(input?.kind);
    if (!kind) {
      return Rules.refusal("Pick a product kind from the list.", "kind");
    }
    const result = {
      ok: true,
      kind: kind.id,
      label: kind.label,
      inScope: true,
      category: "",
      procedures: [],
      notifiedBody: "",
      notes: [],
      citations: [],
    };
    if (kind.group === "excluded") {
      result.inScope = false;
      result.category = `Excluded by Article 2(2)${kind.point}`;
      result.notes.push(`Article 2(2)${kind.point} excludes ${Rules.EXCLUSIONS[kind.point]}.`);
      if (kind.point === "(i)" || kind.point === "(g)") {
        result.notes.push("Machinery mounted on such a vehicle or tractor stays in scope: assess the mounted machinery on its own.");
      }
      result.citations.push("Art. 2(2)" + kind.point);
      return Rules.withSource(result);
    }
    if (kind.group === "annexA") {
      result.category = `Annex I Part A, point ${kind.point}`;
      result.procedures = [Rules.MODULES["B+C"], Rules.MODULES.H, Rules.MODULES.G];
      result.notifiedBody = "Required: Article 25(2) allows only Module B+C, H or G, each involving a notified body. Internal production control (Module A) is not allowed.";
      result.citations.push("Annex I Part A", "Art. 25(2)");
    } else if (kind.group === "annexB") {
      result.category = `Annex I Part B, point ${kind.point}`;
      if (input.fullyHarmonised === true) {
        result.procedures = [Rules.MODULES.A, Rules.MODULES["B+C"], Rules.MODULES.H, Rules.MODULES.G];
        result.notifiedBody = "Not required if you use Module A, which Article 25(3) allows only because the product is built fully to harmonised standards or common specifications specific to this category that cover all relevant essential health and safety requirements.";
      } else {
        result.procedures = [Rules.MODULES["B+C"], Rules.MODULES.H, Rules.MODULES.G];
        result.notifiedBody = "Required: without harmonised standards or common specifications specific to this category covering all relevant requirements, Article 25(3) allows only Module B+C, H or G.";
        if (input.fullyHarmonised === undefined) {
          result.notes.push("If the product is built fully to harmonised standards or common specifications specific to this category, covering all relevant requirements, Module A also becomes possible.");
        }
      }
      result.citations.push("Annex I Part B", "Art. 25(3)");
    } else if (kind.group === "partly") {
      result.category = "Partly completed machinery (not machinery itself)";
      result.procedures = [];
      result.notifiedBody = "Not applicable: partly completed machinery carries a declaration of incorporation, not the CE marking procedure for machinery.";
      result.notes.push("Prepare the technical documentation for partly completed machinery (Annex IV Part B), the declaration of incorporation (Annex V Part B) and the assembly instructions, as Article 11 requires.");
      result.citations.push("Art. 3", "Art. 11", "Annex IV Part B", "Annex V Part B");
    } else {
      result.category = "Not listed in Annex I";
      result.procedures = [Rules.MODULES.A];
      result.notifiedBody = "Not required: Article 25(4) sets internal production control (Module A) for products not listed in Annex I.";
      result.citations.push("Art. 25(4)");
    }
    if (kind.id === "rmtd") {
      result.notes.push("Article 3(9): when the device is placed on the market with a guard, the device and the guard count as one item.");
      result.citations.push("Art. 3(9)");
    }
    if (input.placedBeforeApplication === true) {
      result.notes.push("Units placed on the market in conformity with Directive 2006/42/EC before 20 January 2027 can still be made available after that date (Article 52). Every unit placed on the market from 20 January 2027 must meet this Regulation.");
      result.citations.push("Art. 52");
    }
    if (input.digitalInstructions === true) {
      result.notes.push(...Rules.DIGITAL_DUTIES);
      result.citations.push("Art. 10(7)");
    }
    if (input.nonProfessionalUsers === true) {
      result.notes.push("Because non-professional users can be expected to use it, the safety information essential for putting it into service and using it safely must also be supplied on paper (Art. 10(7)), and the instructions must be worded for non-professional operators (Annex III 1.7.4.1(b)).");
      result.citations.push("Art. 10(7)", "Annex III 1.7.4.1");
    }
    return Rules.withSource(result);
  }

  /**
   * Add the source and the reminder that this is a reading aid.
   *
   * :param result: The assessment.
   * :return: The same object with appliesFrom, source and disclaimer.
   */
  static withSource(result) {
    result.appliesFrom = Rules.APPLIES_FROM;
    result.source = Rules.SOURCE.url;
    result.disclaimer = "A reading aid based on the consolidated text, not legal advice. Confirm the procedure with a notified body or the official text.";
    return result;
  }

  /**
   * Compare the items an instructions manual covers with Annex III 1.7.4.2(1).
   *
   * :param covered: The letters a to x the manual already covers.
   * :param notApplicable: The letters that do not apply to this product.
   * :return: The covered, not applicable and missing items, or a refusal.
   */
  static checkInstructions(covered, notApplicable = []) {
    const known = new Set(Rules.itemIds());
    for (const [field, list] of [["covered", covered], ["notApplicable", notApplicable]]) {
      if (!Array.isArray(list)) {
        return Rules.refusal(`${field} must be a list of letters a to x.`, field);
      }
      const bad = list.find((letter) => !known.has(letter));
      if (bad !== undefined) {
        return Rules.refusal(`"${bad}" is not an item of Annex III 1.7.4.2(1); use letters a to x.`, field);
      }
    }
    const both = covered.find((letter) => notApplicable.includes(letter));
    if (both) {
      return Rules.refusal(`Item ${both} cannot be both covered and not applicable.`, "notApplicable");
    }
    const missing = Rules.INSTRUCTION_ITEMS.filter((item) => !covered.includes(item.id) && !notApplicable.includes(item.id));
    return {
      ok: true,
      ref: "Annex III 1.7.4.2(1)",
      total: Rules.INSTRUCTION_ITEMS.length,
      covered: [...covered].sort(),
      notApplicable: [...notApplicable].sort(),
      missing: missing.map((item) => ({item: item.id, text: item.text})),
      source: Rules.SOURCE.url,
    };
  }

  /**
   * Days from a date to the general application date.
   *
   * :param today: The date as YYYY-MM-DD.
   * :return: Whole days until 20 January 2027; negative once it has passed.
   */
  static daysToApplication(today) {
    const start = Date.parse(`${today}T00:00:00Z`);
    const end = Date.parse(`${Rules.APPLIES_FROM}T00:00:00Z`);
    return Math.round((end - start) / 86400000);
  }
}
