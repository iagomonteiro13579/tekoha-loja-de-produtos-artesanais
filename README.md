<p align="center"><img src="assets/logo-tekoha.svg" width="110" alt="Símbolo TEKOHÁ"></p>
<h1 align="center">TEKOHÁ</h1>
<p align="center"><strong>Loja de produtos artesanais</strong></p>
<p align="center">Design minimalista. Navegação fluida. O trabalho artesanal em primeiro plano.</p>

---

A TEKOHÁ reúne velas, sabonetes, escalda-pés, incensos, aromatizadores e kits em uma experiência digital dedicada aos detalhes. Uma vitrine que aproxima o visitante das formas, das texturas e dos aromas de cada peça.

Branco, tipografia Garamond e detalhes em ouro ancestral dão espaço às imagens. O cabeçalho translúcido acompanha a navegação; os filtros ajudam a descobrir a coleção por categoria, formato e fragrância.

<p align="center">
  <img src="assets/products/pote-pate-165g/01-apagada.webp" width="30%" alt="Vela em pote patê com detalhes vermelhos e marrons">
  <img src="assets/products/concha/01-apagada.webp" width="30%" alt="Vela artesanal em forma de concha">
  <img src="assets/products/flor-cerejeira-32g/01-apagada.webp" width="30%" alt="Vela flor de cerejeira">
</p>

## Uma experiência feita para explorar

- **Vitrine editorial:** 16 produtos em quatro seções, cards com borda creme discreta e informações essenciais.
- **Catálogo:** 28 entradas e 84 imagens organizadas por produto.
- **Navegação contextual:** mega menu com prévias que acompanham o item selecionado e acesso direto às categorias.
- **Descoberta por aroma:** alternância de produtos compatíveis; referências apenas pela cor são identificadas separadamente.
- **Filtros combinados:** categoria, formato, aroma, medida, coleção, peça, preço e venda por unidade ou lote.
- **Galerias:** imagens de velas apagadas e acesas, troca no hover, miniaturas, ampliação e produtos relacionados.
- **Sacola de simulação:** seleção por unidade/lote e totais calculados em centavos.
- **Personalização:** opção em cada produto, com escolha de quantidade e a mesma base de preços; itens personalizados ficam identificados na sacola.
- **Área de conta:** interface com assinatura dourada, ação principal em verde musgo e contornos terracota; autenticação ainda em preparação.
- **Layout responsivo:** quatro colunas no desktop, duas em telas estreitas e navegação própria para celular.
- **Cuidados de acessibilidade:** teclado, foco visível, nomes acessíveis e respeito às preferências de movimento e transparência reduzidos.

## Tecnologias

| Camada | Tecnologia | Aplicação |
| --- | --- | --- |
| Estrutura | HTML5 | Conteúdo e navegação semântica |
| Apresentação | CSS3 | Grid, Flexbox, responsividade e vidro translúcido |
| Interação | JavaScript | Rotas locais, filtros, galerias e sacola |
| Mídia | WebP, SVG e EB Garamond local | Imagens otimizadas e identidade visual |
| Servidor | NGINX | Arquivos estáticos e políticas HTTP |
| Ambiente | Docker e Docker Compose | Execução reproduzível e isolamento |
| Verificação | Node.js Test Runner | Testes das regras do catálogo |

O frontend executa sem frameworks ou serviços externos. Node.js é usado nas verificações; o navegador recebe HTML, CSS, JavaScript e mídia local.

## Segurança e privacidade

O ambiente utiliza NGINX sem privilégios, filesystem somente leitura, remoção de capabilities e bloqueio de novos privilégios. Há limites de recursos, healthcheck e exposição restrita ao endereço local.

O servidor configura Content Security Policy, proteção contra incorporação em frames, `nosniff` e restrições de câmera, microfone e localização. Fontes e imagens são hospedadas junto do projeto.

A prévia não coleta dados pessoais, não utiliza analytics e mantém a sacola apenas em memória. Esses controles descrevem o ambiente implementado; não representam certificação de segurança ou conformidade legal. Consulte [SECURITY.md](SECURITY.md).

## Executar localmente

Com Git, Docker e Docker Compose instalados:

```sh
git clone https://github.com/iagomonteiro13579/tekoha-loja-de-produtos-artesanais.git
cd tekoha-loja-de-produtos-artesanais
docker compose up --build -d
```

Abra **http://127.0.0.1:8080/**.

```sh
# Conferir o contêiner
docker compose ps

# Encerrar o ambiente
docker compose down
```

Para inspecionar apenas o frontend, execute `python -m http.server 8765 --bind 127.0.0.1` na pasta do projeto. Essa alternativa não aplica as políticas HTTP do NGINX.

## Verificações

Com Node.js instalado:

```sh
node --check app.js
node --check catalog-data.js
node --check catalog-model.js
node --test tests/catalog.test.cjs
```

Os oito testes cobrem ofertas, totais, limites de quantidade, filtros, sorteio de prévias, ordenação e integridade das galerias.

## Organização

```text
├── index.html          # Estrutura principal
├── styles.css          # Identidade visual e layout
├── app.js              # Páginas e interações
├── catalog-data.js     # Produtos e ofertas de referência
├── catalog-model.js    # Filtros e regras da sacola
├── assets/             # Produtos, símbolo e fontes
├── docker/nginx.conf   # Servidor e políticas HTTP
├── tests/              # Verificações do catálogo
├── Dockerfile
└── compose.yaml
```

## Etapa do projeto

Esta versão é um **protótipo navegável**, com catálogo, filtros, galerias e sacola de simulação. Imagens e preços estão em revisão. As telas de conta e checkout são demonstrativas: não recebem dados nem processam compras.

A evolução comercial prevê Firebase Authentication, API, banco de dados, armazenamento de mídia, estoque, frete, pedidos e pagamento. Supabase está em avaliação para banco e armazenamento; essas integrações ainda não fazem parte do código atual.

## Marca e materiais

A identidade TEKOHÁ e os materiais de produto integram este projeto. Este repositório não concede licença aberta de uso. A licença da fonte está preservada em [assets/fonts/OFL.txt](assets/fonts/OFL.txt).
