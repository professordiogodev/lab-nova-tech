# Laboratório — Recolha e Análise de Dados com Python

## Informações Gerais

| | |
|---|---|
| **Tema** | Análise de dados de uma cadeia de lojas de tecnologia (NovaTech) |
| **Duração** | 4 horas |
| **Entrega** | Notebook `.ipynb` com todo o código e respostas |
| **Bibliotecas permitidas** | `csv`, `json`, `math`, `statistics`, `requests` |
| **Bibliotecas proibidas** | `pandas`, `numpy`, `BeautifulSoup` |
| **Servidor de dados** | `https://api.dionamite.com` |
| **Data limite** | *[a preencher pelo instrutor]* |

---

## Contexto

A **NovaTech** é uma cadeia fictícia de lojas de tecnologia em Portugal. Os dados da empresa estão espalhados por várias fontes: APIs JSON, ficheiros CSV e páginas web. O vosso objetivo é **recolher, limpar, cruzar e analisar** estes dados usando apenas Python e as bibliotecas standard.

Cada fonte tem formatos e particularidades diferentes — tal como acontece no mundo real.

---

## Parte 0 — Setup e Verificação (30 min)

### Instalar a biblioteca `requests`

A biblioteca `requests` não vem incluída no Python. Precisam de a instalar:

```
pip install requests
```

> 💡 Se usarem ambientes virtuais ou Anaconda, o comando pode variar. Consultem a documentação: [requests — instalação](https://docs.python-requests.org/en/latest/user/install/)

### Verificar que tudo funciona

Criem uma célula no notebook e testem cada import individualmente. Se algum falhar, resolvam antes de avançar.

Testem também um pedido HTTP simples ao endpoint de health do servidor. Devem receber um JSON com `"status": "ok"`.

> 📚 Documentação: [requests.get()](https://docs.python-requests.org/en/latest/user/quickstart/#make-a-request)

### Verificar que conseguem ler um CSV

Criem uma string com duas linhas de CSV (header + uma linha de dados) e usem o módulo `csv` para a ler. Confirmem que conseguem aceder aos valores.

> 📚 Documentação: [módulo csv](https://docs.python.org/3/library/csv.html)

### Checkpoints

Antes de avançar, confirmem que conseguem responder SIM a todas:

- [ ] `import csv` funciona?
- [ ] `import json` funciona?
- [ ] `import requests` funciona?
- [ ] `import math` funciona?
- [ ] Consigo fazer um GET ao servidor e obter resposta?
- [ ] Consigo ler uma string CSV com `csv.reader`?

---

## Parte 1 — Recolha de Dados das APIs (60 min)

O servidor disponibiliza três endpoints JSON. Cada um tem uma estrutura diferente.

### Endpoint 1: Produtos

```
GET https://api.dionamite.com/api/products
```

- Os dados estão dentro de uma chave específica (não estão diretamente na raiz do JSON)
- Os preços estão em **cêntimos** (inteiros). Exemplo: `89999` = 899,99 €
- Existe um campo `category_id` (numérico) — o mapeamento entre IDs e nomes de categoria vem incluído na resposta
- Filtro disponível: `?category=<id>` (exemplo: `?category=1` para smartphones)

**Desafios:**
1. Obter todos os produtos e guardar numa lista de dicionários
2. Converter os preços de cêntimos para euros
3. Associar o nome da categoria a cada produto usando o mapeamento da resposta

> 💡 Dica: Explorem a estrutura da resposta com `type()` e `.keys()` antes de aceder aos dados.

### Endpoint 2: Vendas

```
GET https://api.dionamite.com/api/sales
```

- Os dados estão dentro de uma chave diferente da dos produtos
- As datas estão em formato **ISO 8601** (exemplo: `"2025-01-15T10:23:00Z"`)
- Os valores estão em euros (float)
- Cada venda tem um `product_sku` que liga ao SKU dos produtos
- Filtro disponível: `?store=<nome>` (exemplo: `?store=NovaTech Lisboa Centro`)

**Desafios:**
1. Obter todas as vendas
2. Extrair a data (apenas o dia) de uma string ISO 8601
3. Conseguir agrupar vendas por loja

> 💡 Dica: Uma data ISO 8601 tem sempre o formato `YYYY-MM-DDTHH:MM:SSZ`. Pensem em como separar a parte da data.

### Endpoint 3: Avaliações

```
GET https://api.dionamite.com/api/reviews
```

- Os dados estão dentro de outra chave diferente
- O rating vai de 1 a 5
- As datas estão em **timestamp Unix** (segundos desde 1 de Janeiro de 1970)
- Cada review tem um `product_sku`
- Filtro disponível: `?min_rating=<n>`

**Desafios:**
1. Obter todas as avaliações
2. Converter timestamps Unix para datas legíveis

> 💡 Dica: O módulo `datetime` (que é standard) tem uma função que converte timestamps. Procurem por `fromtimestamp`.

---

## Parte 2 — Recolha de Dados dos CSVs (45 min)

O servidor também disponibiliza três ficheiros CSV. Cada um tem particularidades diferentes.

### Ficheiro 1: Inventário

```
GET https://api.dionamite.com/downloads/inventory.csv
```

- Delimitador: `;` (ponto e vírgula, não vírgula!)
- Encoding: UTF-8
- Headers na primeira linha
- Campo `sku` para cruzamento

**Desafio:** O `csv.reader` usa vírgula por defeito. Como mudar o delimitador?

> 📚 Consultem os parâmetros do `csv.reader()` na documentação.

### Ficheiro 2: Funcionários

```
GET https://api.dionamite.com/downloads/employees.csv
```

- Delimitador: `,`
- **Atenção:** A primeira linha NÃO é o header — é uma linha de metadados que precisam de ignorar
- Encoding: UTF-8 com BOM (Byte Order Mark)
- Campo `loja` para cruzamento

**Desafios:**
1. Como saltar a primeira linha antes de processar?
2. O que é um BOM e como lidar com ele ao ler texto?

> 💡 Dica: Se o primeiro campo do vosso primeiro registo aparecer com caracteres estranhos no início, é o BOM. Podem usar `encoding='utf-8-sig'` ao abrir ficheiros, ou remover manualmente do texto.

### Ficheiro 3: Promoções

```
GET https://api.dionamite.com/downloads/promotions.csv
```

- Delimitador: `\t` (tab)
- Datas no formato `DD/MM/YYYY`
- Alguns campos contêm vírgulas dentro de aspas (não confundir com delimitadores)
- Campo `sku` para cruzamento

**Desafios:**
1. Ler corretamente um CSV com tabs como delimitador
2. Converter datas de `DD/MM/YYYY` para um formato consistente
3. Lidar com campos que contêm texto entre aspas

> 💡 Dica: O `csv.reader` lida automaticamente com aspas se o `quoting` estiver correto. Testem!

### Nota sobre download de ficheiros via `requests`

Não precisam de guardar os ficheiros em disco. Podem obter o conteúdo como texto e processá-lo diretamente.

> 💡 Dica: `response.text` dá-vos o conteúdo como string. Podem usar `io.StringIO()` para o transformar num "ficheiro virtual" que o `csv.reader` consegue ler.

---

## Parte 3 — Centralização e Cruzamento (45 min)

Agora que têm dados de 6 fontes diferentes, o objetivo é **juntar tudo**.

### 3.1 — Dataset centralizado de produtos

Criem uma lista de dicionários onde cada produto tem:
- Informação base (nome, SKU, preço em euros, categoria)
- Stock total (soma do inventário de todas as lojas)
- Rating médio (calculado a partir das reviews)
- Número de vendas (contagem de registos de vendas)
- Se tem promoção ativa (cruzar com promoções)

A **chave de cruzamento** é o `sku` — está presente em todas as fontes.

### 3.2 — Verificação de consistência

Respondam no notebook:
- Há produtos sem vendas? Quais?
- Há produtos sem reviews? Quais?
- Há produtos em promoção que não têm stock?

> 💡 Dica: Construam primeiro um dicionário indexado por SKU para facilitar os lookups. Algo como `{sku: {...dados...}}`.

---

## Parte 4 — Análise Estatística Manual (45 min)

Nesta parte, vão calcular métricas estatísticas **manualmente** (sem usar `statistics`). Depois, validam os resultados com o módulo `statistics`.

### 4.1 — Média

**Fórmula:** soma de todos os valores / número de valores

Calculem:
- Preço médio por categoria
- Rating médio por produto

Depois validem com `statistics.mean()`.

### 4.2 — Mediana

**Fórmula:** valor central após ordenar os dados
- Se nº de valores é ímpar: valor do meio
- Se nº de valores é par: média dos dois valores centrais

Calculem:
- Mediana do número de funcionários por loja
- Mediana dos preços de todos os produtos

Depois validem com `statistics.median()`.

### 4.3 — Moda

**Fórmula:** valor que aparece com mais frequência

Calculem:
- Categoria mais vendida (moda das categorias nos registos de vendas)
- Rating mais frequente

> 💡 Dica: Usem um dicionário para contar frequências. Percorram os dados e incrementem o contador de cada valor.

Depois validem com `statistics.mode()`.

### 4.4 — Variância e Desvio Padrão

**Fórmula (variância populacional):**
1. Calcular a média
2. Para cada valor, calcular (valor - média)²
3. Somar todos os resultados
4. Dividir pelo número de valores

**Desvio padrão** = raiz quadrada da variância (usem `math.sqrt()`)

Calculem:
- Desvio padrão dos totais de vendas por loja
- Variância dos ratings de todos os produtos

Depois validem com `statistics.pstdev()` e `statistics.pvariance()`.

---

## Parte 5 — EXTRA: Web Scraping (30 min)

> ⚠️ Esta parte é **bónus**. Só devem avançar se tiverem completado as partes anteriores.

O servidor tem duas páginas HTML com informação sobre as lojas:

```
GET https://api.dionamite.com/stores
GET https://api.dionamite.com/stores/hours
```

### Desafios

1. **Extrair a tabela de lojas** da página `/stores`
   - A tabela tem: nome, cidade, nº funcionários, data de abertura
   - Usem string methods (`.find()`, `.split()`, slicing) ou `re` (regex)
   - **Não podem usar BeautifulSoup**

2. **Extrair os horários** da página `/stores/hours`
   - Os dados estão numa lista `<ul>` com sub-listas

3. **Cruzar com dados anteriores**
   - Juntem a informação das lojas com os dados de vendas e funcionários

### Pergunta Bónus

> **Qual é a loja com mais vendas per capita (total de vendas em € / nº de funcionários)?**

Para responder, precisam de cruzar: vendas (API), funcionários (CSV ou scraping), e lojas.

---

## Critérios de Avaliação

| Critério | Peso |
|---|---|
| **Parte 0** — Setup funcional e verificações | 5% |
| **Parte 1** — Recolha correta dos 3 endpoints JSON | 20% |
| **Parte 2** — Leitura correta dos 3 CSVs (com particularidades) | 20% |
| **Parte 3** — Cruzamento de dados via SKU e análise de consistência | 20% |
| **Parte 4** — Cálculos estatísticos manuais + validação | 25% |
| **Parte 5 (Bónus)** — Web scraping e análise per capita | 10% |
| **Qualidade do código** — Organização, comentários, clareza | Transversal |

> **Nota:** O bónus pode compensar pontos perdidos noutras partes, até ao máximo de 100%.

---

## Recursos Úteis

- [Módulo `csv` — Documentação oficial](https://docs.python.org/3/library/csv.html)
- [Módulo `json` — Documentação oficial](https://docs.python.org/3/library/json.html)
- [Módulo `math` — Documentação oficial](https://docs.python.org/3/library/math.html)
- [Módulo `statistics` — Documentação oficial](https://docs.python.org/3/library/statistics.html)
- [Biblioteca `requests` — Quickstart](https://docs.python-requests.org/en/latest/user/quickstart/)
- [Módulo `datetime` — Documentação oficial](https://docs.python.org/3/library/datetime.html)
- [Módulo `io` — StringIO](https://docs.python.org/3/library/io.html#io.StringIO)
- [Módulo `re` — Expressões regulares](https://docs.python.org/3/library/re.html)
