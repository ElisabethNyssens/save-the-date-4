import { useState, type SubmitEvent } from "react";
import { GOOGLE_SCRIPT_URL } from "../config";

type Status = "idle" | "submitting" | "success" | "error";

export function AddressForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [submittedName, setSubmittedName] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      noms: getField(formData, "noms"),
      email: getField(formData, "email"),
      rue: getField(formData, "rue"),
      codePostal: getField(formData, "codePostal"),
      ville: getField(formData, "ville"),
      pays: getField(formData, "pays"),
      message: getField(formData, "message"),
    };

    const rueInput = form.elements.namedItem("rue") as HTMLInputElement;
    if (!/\d/.test(payload.rue)) {
      rueInput.setCustomValidity("N'oublie pas le numéro (ex : Rue de la Paix 12)");
      form.reportValidity();
      return;
    }
    rueInput.setCustomValidity("");

    if (!GOOGLE_SCRIPT_URL) {
      console.error("VITE_GOOGLE_SCRIPT_URL manquant : voir README.md pour la configuration.");
      setStatus("error");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!result.ok) {
        throw new Error(result.error ?? "unknown_error");
      }

      setSubmittedName(payload.noms);
      setStatus("success");
      form.reset();
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p className="form-success" role="status">
        Merci {submittedName} ! Ton adresse a bien été enregistrée. 💌
      </p>
    );
  }

  return (
    <form className="address-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="noms">Prénom et nom</label>
        <input id="noms" name="noms" type="text" autoComplete="name" required />
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>

      <div className="field">
        <label htmlFor="rue">Rue et numéro</label>
        <input
          id="rue"
          name="rue"
          type="text"
          autoComplete="street-address"
          required
          onInput={(e) => e.currentTarget.setCustomValidity("")}
        />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="codePostal">Code postal</label>
          <input
            id="codePostal"
            name="codePostal"
            type="text"
            autoComplete="postal-code"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="ville">Ville</label>
          <input id="ville" name="ville" type="text" autoComplete="address-level2" required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="pays">Pays</label>
        <input
          id="pays"
          name="pays"
          type="text"
          autoComplete="country-name"
          defaultValue="Belgique"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="message">Un petit mot pour nous (optionnel)</label>
        <textarea id="message" name="message" placeholder="" rows={3} />
      </div>

      <button type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Envoi..." : "Envoyer"}
      </button>

      {status === "error" && (
        <p className="form-error" role="alert">
          Une erreur est survenue. Réessayez ou contactez-nous directement.
        </p>
      )}
    </form>
  );
}

function getField(formData: FormData, name: string): string {
  return (formData.get(name)?.toString() ?? "").trim();
}
