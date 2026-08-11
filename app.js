const SUPABASE_URL = "https://vvhhfuhwxvwwasirqofq.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_5DMm8SDuIs0KPxHcYnCs-A_t9v3LdVk";
const pulsante = document.getElementById("inizia");
const casellaNome = document.querySelector("input");

const schermataIniziale = document.getElementById("schermata-iniziale");
const schermataGioco = document.getElementById("schermata-gioco");
const schermataFinale = document.getElementById("schermata-finale");
const schermataClassifica = document.getElementById("schermata-classifica");

const nomeGiocatore = document.getElementById("nome-giocatore");

const pulsanteRisposta = document.getElementById("rispondi");
const casellaRisposta = document.getElementById("risposta");
const messaggio = document.getElementById("messaggio");
const numeroSigillo = document.getElementById("numero-sigillo");

const pulsanteClassifica = document.getElementById("apri-classifica");
const tornaHome = document.getElementById("torna-home");
const classificaContenuto = document.getElementById("classifica-contenuto");

let sigilloAttuale = 1;
let vite = 3;
let caduto = false;

let tempoInizio;
let intervalloTimer;

let nomeAvventuriero = "";

const risposteCorrette = [
    "drago",
    "luna",
    "corvo",
    "torre",
    "spada",
    "fuoco",
    "etruscomics"
];


pulsante.addEventListener("click", function() {

    nomeAvventuriero = casellaNome.value.trim();

    if (nomeAvventuriero === "") {
        alert("Devi scegliere un nome da avventuriero!");
        return;
    }

    sigilloAttuale = 1;
    vite = 3;
    caduto = false;

    numeroSigillo.textContent = "1";
    document.getElementById("vite").textContent = "❤️ ❤️ ❤️";
    document.getElementById("timer").textContent = "00:00";

    messaggio.textContent = "";
    casellaRisposta.value = "";

    schermataIniziale.style.display = "none";
    schermataClassifica.style.display = "none";
    schermataFinale.style.display = "none";
    schermataGioco.style.display = "block";

    nomeGiocatore.textContent = "Avventuriero: " + nomeAvventuriero;

    tempoInizio = Date.now();

    intervalloTimer = setInterval(function() {

        const secondiTotali =
            Math.floor((Date.now() - tempoInizio) / 1000);

        const minuti = Math.floor(secondiTotali / 60);
        const secondi = secondiTotali % 60;

        document.getElementById("timer").textContent =
            String(minuti).padStart(2, "0") +
            ":" +
            String(secondi).padStart(2, "0");

    }, 1000);

});


pulsanteRisposta.addEventListener("click", function() {

    const risposta =
        casellaRisposta.value.trim().toLowerCase();

    const rispostaCorretta =
        risposteCorrette[sigilloAttuale - 1];

    if (risposta === rispostaCorretta) {

        messaggio.textContent = "⚔ SIGILLO SPEZZATO!";

        sigilloAttuale++;
        casellaRisposta.value = "";

        if (sigilloAttuale <= 7) {

            numeroSigillo.textContent = sigilloAttuale;

        } else {

            clearInterval(intervalloTimer);

            const tempoFinale =
                document.getElementById("timer").textContent;

            const risultato = {
                nome: nomeAvventuriero,
                tempo: tempoFinale,
                vite: Math.max(vite, 0),
                caduto: caduto
            };

            let risultati =
                JSON.parse(localStorage.getItem("etrusquestRisultati")) || [];

            risultati.push(risultato);

            localStorage.setItem(
                "etrusquestRisultati",
                JSON.stringify(risultati)
            );
fetch(SUPABASE_URL + "risultati", {
    method: "POST",
    headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    },
    body: JSON.stringify({
        nome: risultato.nome,
        tempo: risultato.tempo,
        vite: risultato.vite,
        caduto: risultato.caduto
    })
})
.then(function(response) {
    return response.json();
})
.then(function(data) {
    console.log("RISULTATO SALVATO ONLINE:", data);
})
.catch(function(error) {
    console.error("ERRORE SALVATAGGIO ONLINE:", error);
});

            schermataGioco.style.display = "none";
            schermataFinale.style.display = "block";

            document.getElementById("nome-finale").textContent =
                "Avventuriero: " + nomeAvventuriero;

            document.getElementById("tempo-finale").textContent =
                tempoFinale;

            document.getElementById("vite-finali").textContent =
                Math.max(vite, 0);

            const titoloFinale =
                document.getElementById("titolo-finale");

            if (caduto === true) {
                titoloFinale.textContent = "💀 SEI CADUTO";
            } else {
                titoloFinale.textContent = "⚔ SEI SOPRAVVISSUTO";
            }

        }

    } else {

        vite--;

        messaggio.textContent = "☠ RISPOSTA ERRATA";

        const viteElement =
            document.getElementById("vite");

        if (vite === 2) {
            viteElement.textContent = "❤️ ❤️ 🖤";
        }

        if (vite === 1) {
            viteElement.textContent = "❤️ 🖤 🖤";
        }

        if (vite <= 0) {
            viteElement.textContent = "🖤 🖤 🖤";
            caduto = true;

            messaggio.textContent =
                "💀 SEI CADUTO. Puoi comunque continuare la Quest.";
        }

    }

});


pulsanteClassifica.addEventListener("click", function() {

    schermataIniziale.style.display = "none";
    schermataGioco.style.display = "none";
    schermataFinale.style.display = "none";
    schermataClassifica.style.display = "block";

    classificaContenuto.textContent = "Caricamento...";

fetch(SUPABASE_URL + "risultati?select=*&order=id.desc", {
    method: "GET",
    headers: {
        "apikey": SUPABASE_KEY
    }
})
.then(function(response) {
    return response.json();
})
.then(function(risultati) {

    if (risultati.length === 0) {
        classificaContenuto.textContent =
            "Nessun eroe registrato.";
        return;
    }

    classificaContenuto.innerHTML = "";

    risultati.forEach(function(risultato, indice) {

        let stato = "⚔ SOPRAVVISSUTO";

        if (risultato.caduto === true) {
            stato = "💀 CADUTO";
        }

        classificaContenuto.innerHTML +=
            "<p>" +
            "<strong>" +
            (indice + 1) + ". " + risultato.nome +
            "</strong><br>" +
            "Tempo: " + risultato.tempo + "<br>" +
            "Vite rimaste: " + risultato.vite + "<br>" +
            stato +
            "</p>";

    });

})
.catch(function(error) {

    classificaContenuto.textContent =
        "Errore nel caricamento del Tabellone.";

    console.error(error);

});

});


tornaHome.addEventListener("click", function() {

    schermataClassifica.style.display = "none";
    schermataIniziale.style.display = "block";

});
async function provaSupabase() {

    const risposta = await fetch(SUPABASE_URL + "risultati?select=*", {
        method: "GET",
        headers: {
            "apikey": SUPABASE_KEY
        }
    });

    const dati = await risposta.json();

    console.log("RISPOSTA SUPABASE:", dati);
}

provaSupabase();