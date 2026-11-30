const CODES = {
    0: "ясно", 1: "в основном ясно", 2: "переменная облачность", 3: "пасмурно",
    45: "туман", 48: "изморозь",
    51: "слабая морось", 53: "морось", 55: "сильная морось",
    61: "небольшой дождь", 63: "дождь", 65: "сильный дождь",
    71: "небольшой снег", 73: "снег", 75: "сильный снег",
    80: "ливень", 81: "ливень", 82: "сильный ливень",
    95: "гроза", 96: "гроза с градом", 99: "сильная гроза с градом"
};

class WeatherWidget extends HTMLElement {
    static get observedAttributes() {
        return ["city"];
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loaded = false;
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    width: 260px;
                    margin-bottom: 16px;
                    padding: 16px;
                    border-radius: 12px;
                    background: var(--w-bg, #1d2b3a);
                    color: var(--w-fg, #e8f1ff);
                    font-size: var(--w-size, 16px);
                    font-family: Arial, sans-serif;
                }
                .city { font-size: 0.85em; opacity: 0.7; text-transform: uppercase; letter-spacing: 1px; }
                .city::before { content: "☁ "; }
                .temp { font-size: 2.4em; line-height: 1.1; }
                .temp::after { content: " °C"; font-size: 0.5em; opacity: 0.8; }
                .temp + .row { margin-top: 6px; }
                .row + .row { margin-top: 2px; }
                .row span { opacity: 0.75; }
                .card:hover .temp { color: #ffd166; }
                .err { color: #ff9d9d; }
            </style>
            <div class="card">
                <div class="city"></div>
                <div class="temp">--</div>
                <div class="row"><span>условия:</span> <b class="cond">загрузка</b></div>
                <div class="row"><span>ветер:</span> <b class="wind">--</b> м/с</div>
            </div>
        `;
    }

    connectedCallback() {
        if (this.loaded) return;
        this.loaded = true;
        this.load();
    }

    attributeChangedCallback(name, was, now) {
        if (name !== "city" || was === now) return;
        this.shadowRoot.querySelector(".city").textContent = now || "";
    }

    async load() {
        const lat = this.getAttribute("lat");
        const lon = this.getAttribute("lon");
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
            `&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`;
        const t = this.shadowRoot.querySelector(".temp");
        const cond = this.shadowRoot.querySelector(".cond");
        const wind = this.shadowRoot.querySelector(".wind");
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error("ответ " + res.status);
            const data = await res.json();
            if (!this.isConnected) {
                this.loaded = false;
                return;
            }
            const now = data.current;
            t.textContent = Math.round(now.temperature_2m);
            cond.textContent = CODES[now.weather_code] || "код " + now.weather_code;
            wind.textContent = now.wind_speed_10m.toFixed(1);
        } catch (e) {
            t.textContent = "--";
            cond.textContent = "нет данных";
            cond.classList.add("err");
            wind.textContent = "--";
            console.warn("погода не загрузилась", e.message);
        }
    }
}

customElements.define("weather-widget", WeatherWidget);
