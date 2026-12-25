// À coller dans l'éditeur Apps Script lié au Google Sheet (Extensions > Apps Script).
// Voir README.md pour les instructions de déploiement complètes.
//
// La feuille "Adresses" doit avoir cette ligne d'en-tête (ordre libre) :
// Prénom et nom | Email | Rue et numéro | Code postal | Ville | Pays | Message

var SHEET_NAME = "Adresses";
var REQUIRED_COLUMNS = [
  "Prénom et nom",
  "Email",
  "Rue et numéro",
  "Code postal",
  "Ville",
  "Pays",
  "Message",
];

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var noms = clean(data.noms);
    var email = clean(data.email);
    var rue = clean(data.rue);
    var codePostal = clean(data.codePostal);
    var ville = clean(data.ville);
    var pays = clean(data.pays);
    var message = clean(data.message);

    if (!noms || !email || !rue || !codePostal || !ville || !pays) {
      return jsonResponse({ ok: false, error: "missing_fields" });
    }

    if (!/\d/.test(rue)) {
      return jsonResponse({ ok: false, error: "street_missing_number" });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: "sheet_not_found" });
    }

    var col = getColumnMap(sheet);
    for (var i = 0; i < REQUIRED_COLUMNS.length; i++) {
      if (!col[REQUIRED_COLUMNS[i]]) {
        return jsonResponse({ ok: false, error: "missing_column_" + REQUIRED_COLUMNS[i] });
      }
    }

    var rowIndex = findExistingRow(sheet, col, noms);

    var values = {
      "Prénom et nom": noms,
      Email: email,
      "Rue et numéro": rue,
      "Code postal": codePostal,
      Ville: ville,
      Pays: pays,
      Message: message,
    };

    for (var key in values) {
      sheet.getRange(rowIndex, col[key]).setValue(values[key]);
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function getColumnMap(sheet) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var col = {};
  headers.forEach(function (name, i) {
    col[name.toString().trim()] = i + 1;
  });
  return col;
}

// Renvoie la ligne existante si "Prénom et nom" correspond déjà à une entrée,
// sinon la première ligne vide en dessous des données (upsert).
function findExistingRow(sheet, col, noms) {
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var nomsValues = sheet.getRange(2, col["Prénom et nom"], lastRow - 1, 1).getValues();

    for (var r = 0; r < nomsValues.length; r++) {
      if (nomsValues[r][0].toString().trim().toLowerCase() === noms.toLowerCase()) {
        return r + 2;
      }
    }
  }
  return lastRow + 1;
}

function clean(value) {
  return (value || "").toString().trim();
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
