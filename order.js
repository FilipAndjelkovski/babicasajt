(function () {
  var form = document.getElementById("order-form");
  if (!form) return;

  var CONFIG = window.BABICA_FORM_CONFIG || {};
  var ACCESS_KEY = (CONFIG.accessKey || "").trim();
  var ENDPOINT = "https://api.web3forms.com/submit";

  var status = document.getElementById("order-status");
  var submitBtn = form.querySelector(".order__submit");

  function setStatus(text, kind) {
    if (!status) return;
    status.textContent = text || "";
    status.setAttribute("data-state", kind || "");
  }

  if (new URLSearchParams(window.location.search).get("sent") === "1") {
    setStatus("Hvala! Porudžbina je poslata. Javićemo vam se uskoro sa uputstvom za uplatu.", "success");
    if (window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + "#poruci-pdf");
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!ACCESS_KEY) {
      setStatus(
        "Forma još nije aktivirana na serveru. Pozovite 065 355 8221 ili pišite na babicajasmina@gmail.com.",
        "error"
      );
      return;
    }

    if (typeof form.reportValidity === "function" && !form.reportValidity()) {
      return;
    }

    var data = new FormData(form);
    var firstname = data.get("firstname") || "";
    var lastname = data.get("lastname") || "";
    var phone = data.get("phone") || "";
    var email = data.get("email") || "";
    var notes = data.get("notes") || "";

    var message =
      "Proizvod: PDF (digitalno) — Babica – mali saveti za velike brige\n" +
      "Ime: " + firstname + "\n" +
      "Prezime: " + lastname + "\n" +
      "Telefon: " + phone + "\n" +
      "Email kupca: " + email + "\n" +
      (notes ? "Napomena: " + notes : "");

    var payload = {
      access_key: ACCESS_KEY,
      subject: "Porudžbina PDF knjige — Babica",
      from_name: "Babica sajt",
      name: firstname + " " + lastname,
      email: email,
      phone: phone,
      message: message,
    };

    if (submitBtn) submitBtn.disabled = true;
    setStatus("Šaljemo porudžbinu…", "loading");

    fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().then(function (json) {
          if (!res.ok) throw new Error(json.message || "HTTP " + res.status);
          return json;
        });
      })
      .then(function (json) {
        if (json && json.success) {
          setStatus("Hvala! Porudžbina je poslata. Javićemo vam se uskoro sa uputstvom za uplatu.", "success");
          form.reset();
        } else {
          throw new Error(json.message || "Slanje nije uspelo");
        }
      })
      .catch(function (err) {
        setStatus(
          "Slanje nije uspelo. Pokušajte ponovo ili nas pozovite na 065 355 8221.",
          "error"
        );
        if (window.console && console.error) console.error(err);
      })
      .then(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
  });
})();
