
const links = {
    platform: "../platform/index.html",

    bots: "",
    telegram: "",
    whatsapp: "",
    instagram: "",
    youtube: "",
    tiktok: "",
    facebook: ""
};

document.querySelectorAll("[data-link]").forEach(card => {
    const key = card.dataset.link;
    const destination = links[key];

    if (destination) {
        card.href = destination;

        if (destination.startsWith("http")) {
            card.target = "_blank";
            card.rel = "noopener noreferrer";
        }
    } else {
        card.href = "#";

        card.addEventListener("click", event => {
            event.preventDefault();
            alert("This TradeNova link is coming soon!");
        });
    }
});
