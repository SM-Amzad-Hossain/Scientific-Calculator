/* Regression tests for the CASIO catalogue and per-model profiles. */
const assert = require("node:assert/strict");
const Catalog = require("../www/js/casio-models.js");

assert.equal(Catalog.MODELS.length, 63, "the all-category catalogue must contain 63 listings");
assert.deepEqual(Catalog.validateCatalog(), [], "catalogue validation should be clean");

const counts = {};
Catalog.MODELS.forEach((model) => { counts[model.category] = (counts[model.category] || 0) + 1; });
assert.deepEqual(counts, { standard: 49, graphic: 6, "cas-graphic": 1, programmable: 4, financial: 3 });
assert.equal(new Set(Catalog.MODELS.map((model) => model.id)).size, 63, "model ids must be unique");
assert.equal(new Set(Catalog.MODELS.map((model) => model.profile)).size, 63, "each listing gets its own profile object");
assert.equal(new Set(Catalog.MODELS.map((model) => model.profile.layoutSignature)).size, 63, "each listing has a distinct layout signature");

Catalog.MODELS.forEach((model) => {
  assert.ok(model.profile, model.id + " has a profile");
  assert.ok(model.layouts.scientific.length > 0, model.id + " has a scientific keypad");
  assert.ok(model.layouts.basic.length > 0, model.id + " has a basic keypad");
  assert.ok(model.functions.length > 0, model.id + " has functions");
  assert.ok(model.display.name, model.id + " has display metadata");
  assert.ok(model.theme.device && model.theme.accent, model.id + " has a device theme");
  model.layouts.scientific.flat().forEach((key) => {
    assert.ok(key.label, model.id + " key has a label");
    assert.ok(key.action, model.id + " key has an action");
  });
});

assert.equal(Catalog.MODELS.filter((model) => model.series === "ex").length, 8, "all eight EX variants are retained");
assert.ok(Catalog.getModel("fx-991EX-PK"), "model lookup is case insensitive");
assert.equal(Catalog.getModel("fx-50F II").id, "fx-50f-ii");
assert.notDeepEqual(
  Catalog.getModel("fx-991cw").layouts.scientific,
  Catalog.getModel("fx-991ms-2").layouts.scientific,
  "CW and MS use different key order"
);
assert.notDeepEqual(
  Catalog.getModel("fx-991ex").layouts.scientific,
  Catalog.getModel("fx-991es plus-2").layouts.scientific,
  "EX and ES PLUS use different key order"
);
assert.ok(!Catalog.getModel("fx-82ms-2").groups.includes("matrix"), "small MS models do not get matrix tools");
assert.ok(Catalog.getModel("fx-991ms-2").groups.includes("matrix"), "large MS models get matrix tools");
assert.ok(Catalog.getModel("fx-82cw").groups.includes("spreadsheet"), "CW includes its spreadsheet/table profile");
assert.ok(Catalog.getModel("fx-cg100").groups.includes("python"), "CG100 includes Python");
assert.ok(!Catalog.getModel("fx-9750gii").groups.includes("python"), "9750GII does not get the Python profile");
assert.ok(Catalog.getModel("fc-200v-2").groups.includes("bond"), "FC-200V-2 includes bond tools");
assert.ok(!Catalog.getModel("fc-100v-2").groups.includes("bond"), "FC-100V-2 does not include bond tools");
assert.ok(Catalog.getModel("fx-cp400").groups.includes("graphing"), "ClassPad includes graphing");

console.log("CASIO catalogue: 63 models, category counts, profiles, layouts, and capability gates passed");
