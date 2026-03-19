const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());

// ─── Shared Data ────────────────────────────────────────────────────────────

const STORES = [
  { name: "NovaTech Lisboa Centro", city: "Lisboa", employees: 34, opened: "2018-03-15" },
  { name: "NovaTech Porto Boavista", city: "Porto", employees: 28, opened: "2018-07-22" },
  { name: "NovaTech Braga Parque", city: "Braga", employees: 18, opened: "2019-01-10" },
  { name: "NovaTech Coimbra Shopping", city: "Coimbra", employees: 15, opened: "2019-06-05" },
  { name: "NovaTech Faro Marina", city: "Faro", employees: 12, opened: "2020-02-20" },
  { name: "NovaTech Aveiro Forum", city: "Aveiro", employees: 14, opened: "2020-09-01" },
  { name: "NovaTech Setúbal Centro", city: "Setúbal", employees: 11, opened: "2021-04-18" },
  { name: "NovaTech Funchal", city: "Funchal", employees: 10, opened: "2022-01-12" },
];

const STORE_HOURS = [
  { name: "NovaTech Lisboa Centro", weekday: "09:00–21:00", saturday: "10:00–20:00", sunday: "10:00–18:00" },
  { name: "NovaTech Porto Boavista", weekday: "09:30–21:00", saturday: "10:00–20:00", sunday: "Fechado" },
  { name: "NovaTech Braga Parque", weekday: "10:00–21:00", saturday: "10:00–20:00", sunday: "10:00–18:00" },
  { name: "NovaTech Coimbra Shopping", weekday: "10:00–22:00", saturday: "10:00–22:00", sunday: "10:00–20:00" },
  { name: "NovaTech Faro Marina", weekday: "09:00–20:00", saturday: "09:00–19:00", sunday: "Fechado" },
  { name: "NovaTech Aveiro Forum", weekday: "10:00–21:00", saturday: "10:00–20:00", sunday: "11:00–18:00" },
  { name: "NovaTech Setúbal Centro", weekday: "09:30–20:30", saturday: "10:00–19:00", sunday: "Fechado" },
  { name: "NovaTech Funchal", weekday: "10:00–20:00", saturday: "10:00–18:00", sunday: "Fechado" },
];

const CATEGORIES = {
  1: "Smartphones",
  2: "Laptops",
  3: "Acessórios",
  4: "Tablets",
  5: "Gaming",
};

// Prices in CENTS (integer)
const PRODUCTS = [
  { id: 1, sku: "NT-SM001", name: "iPhone 15", category_id: 1, price_cents: 89999, brand: "Apple" },
  { id: 2, sku: "NT-SM002", name: "Samsung Galaxy S24", category_id: 1, price_cents: 74999, brand: "Samsung" },
  { id: 3, sku: "NT-SM003", name: "Google Pixel 8", category_id: 1, price_cents: 64999, brand: "Google" },
  { id: 4, sku: "NT-SM004", name: "Xiaomi 14", category_id: 1, price_cents: 49999, brand: "Xiaomi" },
  { id: 5, sku: "NT-LP001", name: "MacBook Air M3", category_id: 2, price_cents: 129999, brand: "Apple" },
  { id: 6, sku: "NT-LP002", name: "Dell XPS 15", category_id: 2, price_cents: 149999, brand: "Dell" },
  { id: 7, sku: "NT-LP003", name: "Lenovo ThinkPad X1 Carbon", category_id: 2, price_cents: 134999, brand: "Lenovo" },
  { id: 8, sku: "NT-LP004", name: "HP Spectre x360", category_id: 2, price_cents: 119999, brand: "HP" },
  { id: 9, sku: "NT-AC001", name: "AirPods Pro 2", category_id: 3, price_cents: 27999, brand: "Apple" },
  { id: 10, sku: "NT-AC002", name: "Logitech MX Master 3S", category_id: 3, price_cents: 9999, brand: "Logitech" },
  { id: 11, sku: "NT-AC003", name: "Samsung T7 SSD 1TB", category_id: 3, price_cents: 11999, brand: "Samsung" },
  { id: 12, sku: "NT-AC004", name: "Anker PowerBank 20000mAh", category_id: 3, price_cents: 4999, brand: "Anker" },
  { id: 13, sku: "NT-AC005", name: "Keychron K2 Mechanical Keyboard", category_id: 3, price_cents: 8999, brand: "Keychron" },
  { id: 14, sku: "NT-TB001", name: "iPad Air M2", category_id: 4, price_cents: 69999, brand: "Apple" },
  { id: 15, sku: "NT-TB002", name: "Samsung Galaxy Tab S9", category_id: 4, price_cents: 64999, brand: "Samsung" },
  { id: 16, sku: "NT-TB003", name: "Lenovo Tab P12 Pro", category_id: 4, price_cents: 34999, brand: "Lenovo" },
  { id: 17, sku: "NT-GM001", name: "PS5 DualSense Controller", category_id: 5, price_cents: 6999, brand: "Sony" },
  { id: 18, sku: "NT-GM002", name: "Nintendo Switch OLED", category_id: 5, price_cents: 34999, brand: "Nintendo" },
  { id: 19, sku: "NT-GM003", name: "Xbox Series X", category_id: 5, price_cents: 49999, brand: "Microsoft" },
  { id: 20, sku: "NT-GM004", name: "SteelSeries Arctis Nova 7", category_id: 5, price_cents: 17999, brand: "SteelSeries" },
  { id: 21, sku: "NT-SM005", name: "OnePlus 12", category_id: 1, price_cents: 59999, brand: "OnePlus" },
  { id: 22, sku: "NT-LP005", name: "ASUS ZenBook 14", category_id: 2, price_cents: 99999, brand: "ASUS" },
];

const STORE_NAMES = STORES.map((s) => s.name);
const SKUS = PRODUCTS.map((p) => p.sku);

// Sales: values in euros (float), dates in ISO 8601
const SALES = [
  { id: 1, product_sku: "NT-SM001", store: "NovaTech Lisboa Centro", quantity: 3, total_eur: 2699.97, date: "2025-01-15T10:23:00Z" },
  { id: 2, product_sku: "NT-SM002", store: "NovaTech Lisboa Centro", quantity: 2, total_eur: 1499.98, date: "2025-01-16T14:05:00Z" },
  { id: 3, product_sku: "NT-LP001", store: "NovaTech Porto Boavista", quantity: 1, total_eur: 1299.99, date: "2025-01-17T09:30:00Z" },
  { id: 4, product_sku: "NT-AC001", store: "NovaTech Porto Boavista", quantity: 5, total_eur: 1399.95, date: "2025-01-18T11:45:00Z" },
  { id: 5, product_sku: "NT-GM002", store: "NovaTech Braga Parque", quantity: 4, total_eur: 1399.96, date: "2025-01-19T16:20:00Z" },
  { id: 6, product_sku: "NT-TB001", store: "NovaTech Braga Parque", quantity: 2, total_eur: 1399.98, date: "2025-01-20T10:00:00Z" },
  { id: 7, product_sku: "NT-SM003", store: "NovaTech Coimbra Shopping", quantity: 1, total_eur: 649.99, date: "2025-01-21T13:15:00Z" },
  { id: 8, product_sku: "NT-LP002", store: "NovaTech Coimbra Shopping", quantity: 1, total_eur: 1499.99, date: "2025-01-22T15:40:00Z" },
  { id: 9, product_sku: "NT-AC002", store: "NovaTech Faro Marina", quantity: 3, total_eur: 299.97, date: "2025-01-23T09:10:00Z" },
  { id: 10, product_sku: "NT-GM001", store: "NovaTech Faro Marina", quantity: 6, total_eur: 419.94, date: "2025-01-24T17:30:00Z" },
  { id: 11, product_sku: "NT-SM004", store: "NovaTech Aveiro Forum", quantity: 2, total_eur: 999.98, date: "2025-02-01T10:50:00Z" },
  { id: 12, product_sku: "NT-LP003", store: "NovaTech Aveiro Forum", quantity: 1, total_eur: 1349.99, date: "2025-02-02T14:25:00Z" },
  { id: 13, product_sku: "NT-TB002", store: "NovaTech Setúbal Centro", quantity: 2, total_eur: 1299.98, date: "2025-02-03T11:00:00Z" },
  { id: 14, product_sku: "NT-AC003", store: "NovaTech Setúbal Centro", quantity: 4, total_eur: 479.96, date: "2025-02-04T16:45:00Z" },
  { id: 15, product_sku: "NT-GM003", store: "NovaTech Funchal", quantity: 1, total_eur: 499.99, date: "2025-02-05T09:20:00Z" },
  { id: 16, product_sku: "NT-SM001", store: "NovaTech Funchal", quantity: 1, total_eur: 899.99, date: "2025-02-06T12:30:00Z" },
  { id: 17, product_sku: "NT-LP004", store: "NovaTech Lisboa Centro", quantity: 2, total_eur: 2399.98, date: "2025-02-07T10:15:00Z" },
  { id: 18, product_sku: "NT-AC004", store: "NovaTech Porto Boavista", quantity: 8, total_eur: 399.92, date: "2025-02-08T15:00:00Z" },
  { id: 19, product_sku: "NT-GM004", store: "NovaTech Braga Parque", quantity: 3, total_eur: 539.97, date: "2025-02-09T11:30:00Z" },
  { id: 20, product_sku: "NT-TB003", store: "NovaTech Coimbra Shopping", quantity: 2, total_eur: 699.98, date: "2025-02-10T14:00:00Z" },
  { id: 21, product_sku: "NT-AC005", store: "NovaTech Lisboa Centro", quantity: 3, total_eur: 269.97, date: "2025-02-11T09:45:00Z" },
  { id: 22, product_sku: "NT-SM005", store: "NovaTech Porto Boavista", quantity: 2, total_eur: 1199.98, date: "2025-02-12T13:20:00Z" },
  { id: 23, product_sku: "NT-LP005", store: "NovaTech Faro Marina", quantity: 1, total_eur: 999.99, date: "2025-02-13T10:10:00Z" },
  { id: 24, product_sku: "NT-SM002", store: "NovaTech Aveiro Forum", quantity: 3, total_eur: 2249.97, date: "2025-02-14T16:00:00Z" },
  { id: 25, product_sku: "NT-LP001", store: "NovaTech Setúbal Centro", quantity: 1, total_eur: 1299.99, date: "2025-02-15T11:25:00Z" },
];

// Reviews: dates as Unix timestamps (seconds)
const REVIEWS = [
  { id: 1, product_sku: "NT-SM001", rating: 5, author: "Maria S.", comment: "Excelente telemóvel, muito rápido!", timestamp: 1706000000 },
  { id: 2, product_sku: "NT-SM001", rating: 4, author: "João P.", comment: "Bom mas caro.", timestamp: 1706100000 },
  { id: 3, product_sku: "NT-SM002", rating: 4, author: "Ana L.", comment: "Câmara fantástica.", timestamp: 1706200000 },
  { id: 4, product_sku: "NT-SM003", rating: 5, author: "Pedro M.", comment: "Melhor relação qualidade-preço.", timestamp: 1706300000 },
  { id: 5, product_sku: "NT-SM004", rating: 3, author: "Carla F.", comment: "Bateria podia ser melhor.", timestamp: 1706400000 },
  { id: 6, product_sku: "NT-LP001", rating: 5, author: "Ricardo T.", comment: "Perfeito para trabalho.", timestamp: 1706500000 },
  { id: 7, product_sku: "NT-LP001", rating: 5, author: "Sofia R.", comment: "Leve e potente.", timestamp: 1706600000 },
  { id: 8, product_sku: "NT-LP002", rating: 4, author: "Miguel A.", comment: "Ecrã incrível.", timestamp: 1706700000 },
  { id: 9, product_sku: "NT-LP003", rating: 4, author: "Teresa N.", comment: "Robusto e fiável.", timestamp: 1706800000 },
  { id: 10, product_sku: "NT-LP004", rating: 3, author: "Bruno C.", comment: "Aquece um pouco.", timestamp: 1706900000 },
  { id: 11, product_sku: "NT-AC001", rating: 5, author: "Inês D.", comment: "Cancelamento de ruído top.", timestamp: 1707000000 },
  { id: 12, product_sku: "NT-AC002", rating: 5, author: "Hugo V.", comment: "Melhor rato que já tive.", timestamp: 1707100000 },
  { id: 13, product_sku: "NT-AC003", rating: 4, author: "Luísa G.", comment: "Rápido e compacto.", timestamp: 1707200000 },
  { id: 14, product_sku: "NT-AC004", rating: 4, author: "Tiago B.", comment: "Carrega dois telemóveis.", timestamp: 1707300000 },
  { id: 15, product_sku: "NT-AC005", rating: 5, author: "Marta E.", comment: "Teclado espetacular.", timestamp: 1707400000 },
  { id: 16, product_sku: "NT-TB001", rating: 4, author: "André H.", comment: "Ótimo para desenho.", timestamp: 1707500000 },
  { id: 17, product_sku: "NT-TB002", rating: 4, author: "Rita J.", comment: "Bom ecrã AMOLED.", timestamp: 1707600000 },
  { id: 18, product_sku: "NT-TB003", rating: 3, author: "Nuno K.", comment: "Bom para o preço.", timestamp: 1707700000 },
  { id: 19, product_sku: "NT-GM001", rating: 5, author: "Diana O.", comment: "Haptics incríveis.", timestamp: 1707800000 },
  { id: 20, product_sku: "NT-GM002", rating: 5, author: "Filipe Q.", comment: "Perfeito para a família.", timestamp: 1707900000 },
  { id: 21, product_sku: "NT-GM003", rating: 4, author: "Catarina U.", comment: "Game Pass vale a pena.", timestamp: 1708000000 },
  { id: 22, product_sku: "NT-GM004", rating: 4, author: "Gonçalo W.", comment: "Som excelente, confortável.", timestamp: 1708100000 },
  { id: 23, product_sku: "NT-SM005", rating: 4, author: "Beatriz X.", comment: "Carregamento muito rápido.", timestamp: 1708200000 },
  { id: 24, product_sku: "NT-LP005", rating: 3, author: "Vasco Y.", comment: "Bom mas trackpad pequeno.", timestamp: 1708300000 },
  { id: 25, product_sku: "NT-SM001", rating: 2, author: "Helena Z.", comment: "Muito caro para o que oferece.", timestamp: 1708400000 },
];

// ─── Health ─────────────────────────────────────────────────────────────────

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ─── API Endpoints ──────────────────────────────────────────────────────────

// Products: wrapped in "data", prices in cents, optional ?category=<id>
app.get("/api/products", (req, res) => {
  let results = PRODUCTS;
  if (req.query.category) {
    const catId = parseInt(req.query.category, 10);
    results = results.filter((p) => p.category_id === catId);
  }
  res.json({
    data: results,
    categories: CATEGORIES,
    total: results.length,
  });
});

// Sales: wrapped in "results", dates ISO 8601, values in EUR float, optional ?store=<name>
app.get("/api/sales", (req, res) => {
  let results = SALES;
  if (req.query.store) {
    const storeName = req.query.store;
    results = results.filter((s) => s.store === storeName);
  }
  res.json({
    results: results,
    total: results.length,
    currency: "EUR",
  });
});

// Reviews: wrapped in "reviews", dates as Unix timestamp, optional ?min_rating=<n>
app.get("/api/reviews", (req, res) => {
  let results = REVIEWS;
  if (req.query.min_rating) {
    const minRating = parseInt(req.query.min_rating, 10);
    results = results.filter((r) => r.rating >= minRating);
  }
  res.json({
    reviews: results,
    total: results.length,
    scale: "1-5",
  });
});

// ─── HTML Endpoints (Scraping) ──────────────────────────────────────────────

app.get("/stores", (req, res) => {
  const tableRows = STORES.map(
    (s) =>
      `            <tr>
              <td>${s.name}</td>
              <td>${s.city}</td>
              <td>${s.employees}</td>
              <td>${s.opened}</td>
            </tr>`
  ).join("\n");

  const html = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NovaTech - As Nossas Lojas</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
    nav { background: #1a1a2e; color: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; }
    nav .logo { font-size: 1.5em; font-weight: bold; }
    nav .links a { color: #ccc; text-decoration: none; margin-left: 20px; }
    .hero { background: #16213e; color: white; padding: 60px 30px; text-align: center; }
    .hero h1 { margin: 0; font-size: 2.2em; }
    .hero p { font-size: 1.1em; color: #aaa; }
    .content { max-width: 900px; margin: 30px auto; padding: 0 20px; }
    .about { background: white; padding: 25px; border-radius: 8px; margin-bottom: 30px; }
    .about h2 { color: #1a1a2e; }
    .about p { color: #555; line-height: 1.6; }
    img.banner { width: 100%; height: 200px; background: #ddd; display: block; margin-bottom: 20px; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; }
    th { background: #1a1a2e; color: white; padding: 12px 15px; text-align: left; }
    td { padding: 10px 15px; border-bottom: 1px solid #eee; }
    tr:hover { background: #f9f9f9; }
    footer { text-align: center; padding: 30px; color: #888; font-size: 0.9em; }
    .promo-banner { background: #e94560; color: white; text-align: center; padding: 10px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="promo-banner">🔥 Promoções de Primavera - Até 30% de desconto em acessórios! 🔥</div>
  <nav>
    <div class="logo">NovaTech</div>
    <div class="links">
      <a href="/">Início</a>
      <a href="/stores">Lojas</a>
      <a href="/stores/hours">Horários</a>
      <a href="#">Contacto</a>
    </div>
  </nav>

  <div class="hero">
    <h1>As Nossas Lojas</h1>
    <p>Tecnologia de ponta, perto de si.</p>
  </div>

  <div class="content">
    <div class="about">
      <img class="banner" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='200'%3E%3Crect fill='%231a1a2e' width='900' height='200'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-family='Arial' font-size='24' text-anchor='middle' dy='.3em'%3ENovaTech Stores%3C/text%3E%3C/svg%3E" alt="NovaTech Banner">
      <h2>Sobre a NovaTech</h2>
      <p>Fundada em 2018, a NovaTech é uma cadeia portuguesa de lojas de tecnologia dedicada a oferecer os melhores produtos ao melhor preço. Com lojas em todo o país, a nossa missão é tornar a tecnologia acessível a todos os portugueses.</p>
      <p>Cada loja conta com uma equipa de especialistas prontos a ajudar na escolha do produto ideal. Oferecemos garantia alargada, assistência técnica e um programa de fidelização exclusivo.</p>
    </div>

    <h2 style="color: #1a1a2e;">Localizações</h2>
    <table>
      <thead>
        <tr>
          <th>Nome</th>
          <th>Cidade</th>
          <th>Funcionários</th>
          <th>Data de Abertura</th>
        </tr>
      </thead>
      <tbody>
${tableRows}
      </tbody>
    </table>

    <div class="about" style="margin-top: 30px;">
      <h2>Junte-se à Equipa NovaTech</h2>
      <p>Estamos sempre à procura de talentos apaixonados por tecnologia. Envie o seu CV para carreiras@novatech.pt e venha fazer parte da nossa família.</p>
    </div>
  </div>

  <footer>
    <p>&copy; 2025 NovaTech Portugal. Todos os direitos reservados.</p>
    <p>NIF: 509 123 456 | Sede: Av. da Liberdade 100, 1250-146 Lisboa</p>
  </footer>
</body>
</html>`;
  res.type("html").send(html);
});

app.get("/stores/hours", (req, res) => {
  const listItems = STORE_HOURS.map(
    (s) =>
      `      <li>
        <strong>${s.name}</strong>
        <ul>
          <li>Seg-Sex: ${s.weekday}</li>
          <li>Sábado: ${s.saturday}</li>
          <li>Domingo: ${s.sunday}</li>
        </ul>
      </li>`
  ).join("\n");

  const html = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NovaTech - Horários das Lojas</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
    nav { background: #1a1a2e; color: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; }
    nav .logo { font-size: 1.5em; font-weight: bold; }
    nav .links a { color: #ccc; text-decoration: none; margin-left: 20px; }
    .content { max-width: 700px; margin: 30px auto; padding: 0 20px; }
    h1 { color: #1a1a2e; }
    ul.stores { list-style: none; padding: 0; }
    ul.stores > li { background: white; padding: 20px; margin-bottom: 15px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    ul.stores > li > strong { font-size: 1.2em; color: #1a1a2e; }
    ul.stores > li > ul { margin-top: 10px; padding-left: 20px; }
    ul.stores > li > ul > li { margin: 5px 0; color: #555; }
    footer { text-align: center; padding: 30px; color: #888; font-size: 0.9em; }
    .notice { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <nav>
    <div class="logo">NovaTech</div>
    <div class="links">
      <a href="/">Início</a>
      <a href="/stores">Lojas</a>
      <a href="/stores/hours">Horários</a>
      <a href="#">Contacto</a>
    </div>
  </nav>

  <div class="content">
    <h1>Horários de Funcionamento</h1>
    <div class="notice">
      <strong>Nota:</strong> Horários podem sofrer alterações em feriados nacionais. Consulte a loja mais próxima para confirmar.
    </div>
    <p>Consulte abaixo os horários de funcionamento de cada uma das nossas lojas.</p>
    <ul class="stores">
${listItems}
    </ul>
  </div>

  <footer>
    <p>&copy; 2025 NovaTech Portugal. Todos os direitos reservados.</p>
  </footer>
</body>
</html>`;
  res.type("html").send(html);
});

// ─── CSV Downloads ──────────────────────────────────────────────────────────

app.use("/downloads", express.static(path.join(__dirname, "csv-data")));

// ─── Start Server ───────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`NovaTech API running on http://localhost:${PORT}`);
});
