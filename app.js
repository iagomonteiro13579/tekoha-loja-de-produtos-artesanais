(() => {
  'use strict';
  const products=window.TEKOHA_CATALOG, aromas=window.TEKOHA_AROMAS;
  const {money,slug:aromaSlug,unitPrice,filterProducts,addToBag,summarize,pickPreview}=window.TEKOHA_MODEL;
  const main=document.getElementById('main'),header=document.getElementById('siteHeader'),mega=document.getElementById('megaMenu');
  const mobileMenu=document.getElementById('mobileMenu'),menuToggle=document.getElementById('menuToggle');
  const lightbox=document.getElementById('lightbox'),lightboxImage=document.getElementById('lightboxImage');
  const zoomToggle=document.getElementById('zoomImageToggle');
  const categories=['Todos','Velas','Sabonetes','Escalda-pés','Incensos','Aromatizadores','Kits'];
  const bag=[]; // No localStorage, cookies, analytics or customer data in this preview.
  let currentMega=null,closeTimer,currentProduct=null,selectedImage=0,selectedPack=1,quantity=1,personalized=false,pendingFocus=null;
  const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const findProduct=id=>products.find(p=>p.id===id);
  const shopUrl=(category,family)=>'#/loja'+(category||family?'?'+new URLSearchParams({...category&&{categoria:category},...family&&{formato:family}}):'');
  const imageAlt=(p,i)=>`${p.name}, ${p.category==='Velas'?([1,3].includes(i)?'acesa':'apagada'):'ângulo '+(i+1)}`;
  const routeParams=()=>new URLSearchParams(location.hash.split('?')[1]||'');
  const sectionHead=(id,title,link,label)=>`<div class="section-head"><h2 class="section-title" id="${id}">${title}</h2>${link?`<a class="text-link" href="${link}">${label}</a>`:''}</div>`;
  const empty=(title,text)=>`<div class="empty-state"><h2>${title}</h2><p>${text}</p><a class="text-link" href="#/loja">Ver toda a coleção</a></div>`;
  function card(p){return `<article class="product-card"><a class="product-card-link" href="#/produto/${p.id}" aria-label="Ver ${escapeHtml(p.name)}"><div class="card-media"><img class="main-image" src="${p.images[0]}" alt="${escapeHtml(imageAlt(p,0))}" loading="lazy" width="800" height="1000"><img class="hover-image" src="${p.images[1]||p.images[0]}" alt="" loading="lazy" width="800" height="1000"></div><div class="card-info"><h3 class="card-name">${escapeHtml(p.name)}</h3><div class="card-measure">${escapeHtml(p.measure||'Medida a confirmar')}</div><p class="card-price">${unitPrice(p)===null?'Preço a definir':money(unitPrice(p))}</p></div></a></article>`;}
  const aromaPreviewHistory=new Map();
  const aromaColorReferences={
    'tangerina-e-noz-moscada':['mini-amarela','rosa-amarela-verde'],
    'bergamota-e-flor-de-laranjeira':['mini-amarela','mini-verde','copo-verde-floral']
  };
  function updateAromaPreview(event){
    const chip=event.target.closest('.home-aromas .aroma-chip');
    if(!chip||event.pointerType==='touch')return;
    if(event.type==='pointerover'&&chip.contains(event.relatedTarget))return;
    const section=chip.closest('.home-aromas'),preview=section.querySelector('.aroma-preview');
    const aroma=chip.dataset.aroma;
    const matches=filterProducts(products,{aroma});
    const candidates=matches.length?matches:(aromaColorReferences[aroma]||[]).map(findProduct).filter(Boolean);
    const p=pickPreview(candidates,aromaPreviewHistory.get(aroma));
    section.querySelectorAll('.aroma-chip').forEach(link=>link.classList.toggle('active',link===chip));
    if(!p){preview.innerHTML='<p>As peças deste aroma chegam em breve.</p>';return;}
    aromaPreviewHistory.set(aroma,p.id);
    preview.innerHTML=`<a class="aroma-preview-link" href="#/produto/${p.id}"><img src="${p.images[0]}" alt="${escapeHtml(p.name)}" width="180" height="200"><div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.measure||'Medida a confirmar')}</p><p>${unitPrice(p)===null?'Preço a definir':money(unitPrice(p))}</p>${matches.length?'':'<p class="aroma-reference-note">Referência de cor · aroma a confirmar</p>'}</div></a>`;
  }
  function homeShelf(id,title,ids,href,label){
    return `<section class="section page-shell home-shelf" aria-labelledby="${id}">${sectionHead(id,title,href,label)}<div class="product-grid">${ids.map(findProduct).map(card).join('')}</div></section>`;
  }
  function renderHome(){
    const featured=['pote-pate-165g','flor-cerejeira-32g','copo-cinza-dourado','concha'].map(findProduct);
    main.innerHTML=`<section class="home-intro page-shell" aria-labelledby="homeTitle"><h1 id="homeTitle">O essencial, feito à mão.</h1><p>Velas, formas e aromas para os seus pequenos rituais.</p><nav class="collection-nav" aria-label="Explore as velas"><a href="${shopUrl('Velas','Mini velas')}">Mini velas</a><a href="${shopUrl('Velas','Velas de forma')}">Velas de forma</a><a href="${shopUrl('Velas','Velas em recipiente')}">Velas em recipiente</a><a href="#/loja">Toda a coleção</a></nav></section>
    <section class="section home-products page-shell home-shelf" aria-labelledby="homeCollection">${sectionHead('homeCollection','Velas artesanais')}<div class="product-grid">${featured.map(card).join('')}</div><div class="section-action"><a class="button secondary" href="${shopUrl('Velas')}">Conheça todas as velas</a></div></section>
    ${homeShelf('homeForms','Velas de forma',['arco-iris','busto','hamsa','flor-rosa'],shopUrl('Velas','Velas de forma'),'Explore as formas')}
    <section class="editorial page-shell" aria-labelledby="formsTitle"><img src="${findProduct('rosa-amarela-verde').images[0]}" alt="Vela artesanal em forma de rosa amarela e verde" loading="lazy"><div class="editorial-copy"><h2 id="formsTitle">A forma também faz parte do ritual.</h2><p>Pétalas, curvas e relevos. Peças feitas para serem vistas de perto, com a delicadeza do trabalho artesanal.</p><a class="text-link" href="${shopUrl('Velas','Velas de forma')}">Descubra as velas de forma</a></div></section>
    ${homeShelf('homeVessels','Mini velas e recipientes',['mini-verde','mini-amarela','vela-latinha-vermelha','pote-pate-100g'],shopUrl('Velas'),'Explore as velas')}
    <section class="aroma-section page-shell home-aromas" aria-labelledby="homeAromas"><h2 id="homeAromas">Encontre o seu aroma</h2><p>Entre notas cítricas, florais e amadeiradas.</p><div class="aroma-row">${['Cereja e avelã','Tangerina e noz-moscada','Bergamota e flor de laranjeira','Sândalo'].map(a=>`<a class="aroma-chip" data-aroma="${aromaSlug(a)}" href="#/aromas/${aromaSlug(a)}">${escapeHtml(a)}</a>`).join('')}</div><div class="section-action"><a class="text-link" href="#/aromas">Explore todos os aromas</a></div><div class="aroma-preview" aria-live="polite" aria-atomic="true"><p>Passe sobre um aroma para descobrir uma peça.</p></div></section>
    ${homeShelf('homeRituals','Outras formas de cuidar',['sabonete-rosa-mosqueta-benjoim','escalda-pes-sal-ervas','incenso-sandalo','aromatizador-carro-6ml'],shopUrl(),'Toda a coleção')}`;
  }
  function selectFacet(key,label,values,current){return `<label>${label}<select data-facet="${key}"><option value="">Todos</option>${values.map(item=>{const [value,text]=Array.isArray(item)?item:[item,item];return `<option value="${escapeHtml(value)}" ${current===value?'selected':''}>${escapeHtml(text)}</option>`;}).join('')}</select></label>`;}
  function renderShop(params){
    const f=Object.fromEntries(params),category=categories.includes(f.categoria)?f.categoria:'Todos';f.categoria=category;
    const base=products.filter(p=>category==='Todos'||p.category===category);
    const unique=key=>[...new Set(base.flatMap(p=>p[key]||[]))];
    const visible=filterProducts(products,f);
    main.innerHTML=`<div class="catalog-intro page-shell"><h1 class="display">${category==='Todos'?'Toda a coleção':escapeHtml(category)}</h1><p class="body-copy">Escolha pela forma, pelo aroma ou pelo seu ritual.</p></div><section class="catalog-section page-shell" aria-label="Catálogo de produtos"><div class="catalog-controls"><div class="filter-list" role="group" aria-label="Categoria">${categories.map(c=>`<button class="filter-button ${c===category?'active':''}" data-category="${c}" aria-pressed="${c===category}">${c}</button>`).join('')}</div><label>Ordenar<select data-facet="ordem"><option value="">Seleção da coleção</option>${[['nome','Nome A–Z'],['menor-preco','Menor preço'],['maior-preco','Maior preço']].map(([v,l])=>`<option value="${v}" ${f.ordem===v?'selected':''}>${l}</option>`).join('')}</select></label></div><div class="catalog-facets">${selectFacet('formato','Formato',unique('family'),f.formato)}${selectFacet('aroma','Aroma',unique('aromas').map(a=>[aromaSlug(a),a]),f.aroma)}${selectFacet('oferta','Formato de venda',[['unidade','Unidade'],['lote','Lote']],f.oferta)}</div><details class="extra-filters" ${['medida','colecao','peca','preco'].some(k=>f[k])?'open':''}><summary>Mais filtros</summary><div class="catalog-facets">${selectFacet('medida','Medida',unique('measure'),f.medida)}${selectFacet('colecao','Coleção',unique('collection'),f.colecao)}${selectFacet('peca','Peça',base.map(p=>[p.id,p.name]),f.peca)}${selectFacet('preco','Preço unitário de referência',[['ate-40','Até R$ 40'],['acima-40','Acima de R$ 40']],f.preco)}</div></details><p class="catalog-count" role="status">${visible.length} ${visible.length===1?'produto':'produtos'}${params.size?` · <button class="clear-filter" id="clearFilters">Limpar filtros</button>`:''}</p>${visible.length?`<div class="product-grid">${visible.map(card).join('')}</div>`:empty('Nenhuma peça nesta seleção.','Experimente remover um filtro para encontrar outras peças.')}<p class="media-note">Valores de referência, sem venda ativa. Produtos sem preço ou aroma confirmado permanecem em revisão; imagens conceituais são identificadas no detalhe.</p></section>`;
  }
  function quantityControl(value,context='product',key=''){return `<div class="quantity" role="group" aria-label="Quantidade de ${context==='product'&&selectedPack===1?'unidades':'pacotes'}"><button data-quantity="-1" data-context="${context}" data-key="${key}" aria-label="Diminuir quantidade" ${value<=1?'disabled':''}>−</button><output>${value}</output><button data-quantity="1" data-context="${context}" data-key="${key}" aria-label="Aumentar quantidade" ${value>=20?'disabled':''}>+</button></div>`;}
  function purchaseArea(p){
    const offer=p.offers.find(o=>o.pack===selectedPack);
    const customChoice=`<div class="personalization-choice"><button class="offer-option" id="personalizedToggle" aria-pressed="${personalized}" aria-describedby="personalizedNote">Personalizado</button><p class="review-note" id="personalizedNote">${personalized?'Personalização selecionada. Escolha a quantidade abaixo; a base de preços é a mesma.':'Quer personalizar? Selecione esta opção, sem acréscimo no preço.'}</p></div>`;
    return `<p class="detail-price" id="detailPrice">${offer?money(offer.cents*quantity):'Preço a definir'}</p><p class="price-caption">${offer?`${selectedPack*quantity} ${selectedPack*quantity===1?'unidade':'unidades'} · ${money(offer.cents/selectedPack)} por unidade · valor de referência`:'Esta peça ainda não tem uma oferta definida.'}</p>
    ${p.offers.length?`<p class="offer-label" id="offerLabel">Escolha o formato</p><div class="offer-options" role="group" aria-labelledby="offerLabel">${p.offers.map(o=>`<button class="offer-option" data-pack="${o.pack}" aria-pressed="${selectedPack===o.pack}">${o.pack===1?'Unidade':'Lote '+o.pack}</button>`).join('')}</div>`:''}
    ${customChoice}<p class="offer-label">${selectedPack===1?'Quantidade de unidades':'Quantidade de lotes'}</p><div class="purchase-row">${quantityControl(quantity)}${offer?'<button class="button" id="addToBag">Adicionar à sacola</button>':'<button class="button" disabled>Preço a definir</button>'}</div>
    <p class="review-note">${offer?'Simulação local. O valor final e a disponibilidade serão confirmados antes de abrir as vendas.':'Você pode explorar a opção e a quantidade; esta peça ainda não pode ser adicionada à sacola.'}</p><p class="status-message" id="purchaseStatus" role="status"></p>`;
  }
  function renderProduct(id){
    const p=findProduct(id);if(!p)return renderNotFound();currentProduct=p;selectedImage=0;selectedPack=1;quantity=1;personalized=false;
    const related=products.filter(o=>o.id!==p.id&&o.category===p.category).sort((a,b)=>Number(b.family===p.family)-Number(a.family===p.family)).slice(0,4);
    const notice=p.basis==='conceito'?'Imagem conceitual. Formato, composição e embalagem ainda precisam de aprovação.':p.basis==='derivacao'?'Imagem recriada a partir da referência. A escala e o acabamento final precisam de conferência.':'Fotografias recriadas a partir das peças da marca, em revisão.';
    main.innerHTML=`<div class="detail page-shell"><nav class="breadcrumb" aria-label="Caminho"><a href="#/">Início</a> / <a href="${shopUrl(p.category)}">${p.category}</a> / ${escapeHtml(p.name)}</nav><div class="detail-grid"><div class="detail-media"><div class="detail-main"><img id="detailMainImage" src="${p.images[0]}" alt="${escapeHtml(imageAlt(p,0))}" width="1000" height="1000"><button class="zoom-button" id="zoomButton"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg>Ampliar</button></div><div class="detail-thumbs" role="group" aria-label="Galeria de imagens">${p.images.map((src,i)=>`<button class="detail-thumb ${i===0?'active':''}" data-image-index="${i}" aria-label="Ver foto ${i+1}: ${escapeHtml(imageAlt(p,i))}" aria-pressed="${i===0}"><img src="${src}" alt="" loading="lazy"></button>`).join('')}</div><p class="media-note">${notice}</p></div><div class="detail-copy"><h1>${escapeHtml(p.name)}</h1><p class="detail-measure">${escapeHtml(p.measure||'Medida a confirmar')}</p><p class="body-copy">${escapeHtml(p.description)}</p><div id="purchaseArea">${purchaseArea(p)}</div><div class="detail-accordions"><details><summary>Aroma e matérias-primas</summary><p>${escapeHtml(p.botanical||'O aroma e a composição desta peça ainda serão confirmados. A cor e os elementos decorativos não identificam a fragrância.')}</p>${p.aromas.map(a=>`<a class="text-link" href="#/aromas/${aromaSlug(a)}">Mais peças: ${escapeHtml(a)}</a>`).join('')}</details><details><summary>Sobre a peça</summary><p>${escapeHtml(p.description)}</p>${p.collection?`<p>Coleção ${escapeHtml(p.collection)}.</p>`:''}</details><details><summary>Uso e cuidados</summary><p>${p.category==='Velas'?'Use sobre uma superfície estável e resistente ao calor, longe de materiais inflamáveis, crianças e animais. Nunca deixe a vela acesa sem supervisão. O tempo de queima e os cuidados específicos serão informados na ficha final.':p.category==='Incensos'?'Use um suporte apropriado sobre uma superfície resistente ao calor e em ambiente ventilado. Nunca deixe queimando sem supervisão.':'A composição completa, as instruções de uso e as precauções específicas serão publicadas após a conferência da ficha técnica.'}</p></details><details><summary>Unidade, lotes e entrega</summary><p>${p.offers.length?'As ofertas acima permitem comparar a unidade com os lotes da tabela. A quantidade indica quantos pacotes do formato escolhido entram na sacola.':'Venda por unidade e lote prevista; quantidades e valores desta peça ainda não foram definidos.'} Frete, estoque e prazo de produção dependem da configuração da operação.</p></details></div></div></div>${related.length?`<section class="related" aria-labelledby="relatedTitle">${sectionHead('relatedTitle','Você também pode gostar',shopUrl(p.category),'Ver categoria')}<div class="product-grid">${related.map(card).join('')}</div></section>`:''}</div>`;
  }
  function renderAromas(selectedSlug){
    const selected=aromas.find(a=>aromaSlug(a)===selectedSlug),matched=selected?filterProducts(products,{aroma:selectedSlug}):[];
    main.innerHTML=`<section class="editorial-page page-shell"><h1 class="display">${selected?escapeHtml(selected):'Explore por aroma'}</h1><p class="body-copy">${selected?escapeHtml(window.TEKOHA_AROMA_NOTES[selected]||'Fragrância presente na tabela de essências da marca. As variantes e a descrição olfativa estão em conferência.'):'Escolha uma fragrância para encontrar as peças correspondentes.'}</p><nav class="aroma-row" aria-label="Selecionar aroma">${aromas.map(a=>`<a class="aroma-chip ${selected===a?'active':''}" href="#/aromas/${aromaSlug(a)}" ${selected===a?'aria-current="page"':''}>${escapeHtml(a)}</a>`).join('')}</nav>${selected?`<section class="aroma-results" aria-label="Produtos deste aroma">${matched.length?`<p class="catalog-count">${matched.length} ${matched.length===1?'produto':'produtos'} · propostas da coleção sensorial</p><div class="product-grid">${matched.map(card).join('')}</div>`:empty('Esta seleção está sendo preparada.','Ainda não há uma peça associada com segurança a este aroma. Volte à coleção para explorar os formatos disponíveis.')}</section>`:'<p class="review-note">Algumas fragrâncias ainda aguardam associação com os produtos. A seleção só mostra vínculos presentes nas fichas da marca.</p>'}</section>`;
  }
  function renderAccount(mode){
    const register=mode==='cadastro',reset=mode==='recuperar-senha';
    main.innerHTML=`<section class="account-layout page-shell" aria-labelledby="accountTitle">
      <div class="account-intro"><a class="text-link account-back" href="#/loja">Voltar à loja</a><h1 id="accountTitle">Sua conta <span class="account-wordmark">TEKOHÁ</span></h1><p class="body-copy">Um lugar para acompanhar seus pedidos e os detalhes de cada escolha.</p></div>
      <div class="account-panel"><h2>${register?'Crie sua conta':reset?'Recupere sua senha':'Bem-vindo de volta'}</h2><p class="account-help">${register?'Seus dados de acesso, em um só lugar.':reset?'Informe o e-mail associado à sua conta.':'Entre para continuar sua experiência.'}</p>
        <div class="form-preview" aria-describedby="accountPreviewNotice">${register?'<label>Nome<input disabled autocomplete="off" placeholder="Seu nome"></label>':''}<label>E-mail<input disabled type="email" autocomplete="off" placeholder="seu@email.com"></label>${!reset?'<label>Senha<input disabled type="password" autocomplete="off" placeholder="Sua senha"></label>':''}${register?'<label>Confirme a senha<input disabled type="password" autocomplete="off" placeholder="Repita sua senha"></label>':''}<button class="button wide account-primary" disabled>${register?'Criar conta':reset?'Enviar instruções':'Entrar'}</button></div>
        ${!reset?'<div class="auth-divider"><span>ou</span></div><button class="button secondary wide account-google" disabled>Continuar com o Google</button>':''}
        <div class="auth-links">${mode!=='entrar'?'<a href="#/entrar">Já tenho uma conta</a>':''}${!register?'<a href="#/cadastro">Criar conta</a>':''}${!reset?'<a href="#/recuperar-senha">Esqueci minha senha</a>':''}</div>
        <p class="account-preview-note" id="accountPreviewNotice">Acesso em preparação. Nesta prévia, os campos estão desativados e nenhum dado é enviado.</p>
      </div></section>`;
  }
  function renderBag(){
    const summary=summarize(bag,products);
    main.innerHTML=`<section class="editorial-page page-shell"><h1 class="display">Sua sacola</h1>${bag.length?`<div class="bag-layout"><div>${summary.lines.map(row=>`<article class="bag-item"><a href="#/produto/${row.id}"><img src="${row.product.images[0]}" alt="${escapeHtml(row.product.name)}"></a><div><h2><a href="#/produto/${row.id}">${escapeHtml(row.product.name)}</a></h2><p>${row.pack===1?'Unidade':'Lote de '+row.pack}${row.personalized?' · Personalizado':''} · ${row.units} unidades no total</p>${quantityControl(row.quantity,'bag',row.key)}<button class="remove-item" data-remove="${row.key}">Remover</button></div><div class="bag-item-total">${money(row.cents)}</div></article>`).join('')}</div><aside class="bag-summary"><h2>Resumo da seleção</h2><div class="summary-row"><span>${summary.units} unidades</span><span>${money(summary.total)}</span></div><p class="review-note">Subtotal de referência. Frete e disponibilidade ainda não calculados. Nenhum pedido será criado nesta prévia.</p><a class="button wide" href="#/checkout">Visualizar finalização</a><div class="section-action"><a class="text-link" href="#/loja">Continuar explorando</a></div></aside></div>`:empty('Sua sacola está vazia.','Escolha uma peça com preço de referência para testar a seleção por unidade ou lote.')}</section>`;
  }
  function renderCheckout(){
    const s=summarize(bag,products);
    if(!s.lines.length)return renderBag();
    main.innerHTML=`<section class="editorial-page page-shell"><h1 class="display">Finalização da compra</h1><p class="account-notice">Prévia do fluxo. Campos desativados: nenhum dado pessoal ou pagamento é recebido.</p><div class="checkout-grid"><div><fieldset disabled class="form-preview"><legend>Contato e entrega</legend><label>E-mail para acompanhar o pedido<input type="email" placeholder="seu@email.com"></label><label>Nome do destinatário<input placeholder="Nome completo"></label><div class="form-pair"><label>CEP<input placeholder="00000-000"></label><label>Número<input placeholder="Número"></label></div><label>Endereço<input placeholder="Rua e bairro"></label><label>Complemento (opcional)<input placeholder="Apartamento, bloco…"></label><div class="form-pair"><label>Cidade<input placeholder="Cidade"></label><label>Estado<input placeholder="UF"></label></div></fieldset><h2>Pagamento</h2><p class="body-copy">O pagamento será realizado no ambiente seguro do provedor escolhido. Os dados do cartão não serão armazenados pela loja.</p><button disabled class="button">Continuar para pagamento</button></div><aside class="bag-summary"><h2>Seu pedido</h2>${s.lines.map(r=>`<div class="summary-row"><span>${escapeHtml(r.product.name)}<br><small>${r.units} unidades</small></span><span>${money(r.cents)}</span></div>`).join('')}<div class="summary-row"><strong>Subtotal de referência</strong><span>${money(s.total)}</span></div><p class="review-note">Frete, estoque e pagamento ainda não conectados.</p><a class="text-link" href="#/sacola">Editar sacola</a></aside></div></section>`;
  }
  function renderInformation(page){
    const legal=page==='privacidade'||page==='entrega-trocas';
    if(legal){main.innerHTML=`<section class="editorial-page page-shell legal-copy"><h1 class="display">${page==='privacidade'?'Privacidade':'Entrega e trocas'}</h1>${page==='privacidade'?'<p>Esta prévia local não cria contas, não recebe dados de clientes e não processa pagamentos. A sacola existe apenas na memória da página e é apagada ao recarregar. Não há rastreamento de navegação ou cookies de publicidade.</p><h2>Antes da abertura da loja</h2><p>A política definitiva deverá identificar o responsável pela TEKOHÁ e o canal para exercer direitos, explicar quais dados são necessários para compra e entrega, quem os recebe e os prazos de retenção por finalidade. Os serviços de autenticação, pagamento e entrega ainda não foram conectados.</p><p>Esta é uma descrição da prévia, não uma política completa de uma loja em operação.</p>':'<p>Os prazos, as regiões atendidas, as opções de frete e o canal de atendimento ainda estão sendo definidos. Nenhuma compra é realizada nesta prévia.</p><h2>Informação antes da compra</h2><p>O valor do frete, o prazo de produção e a previsão de entrega deverão aparecer antes de confirmar o pedido. A política de trocas, devoluções e arrependimento será publicada com os dados da empresa antes da abertura das vendas.</p>'}<a class="text-link" href="#/loja">Voltar à coleção</a></section>`;return;}
    const about=page==='sobre';
    main.innerHTML=`<section class="editorial-page page-shell"><h1 class="display">${about?'Feito para estar perto.':'Cuide da sua vela.'}</h1><div class="brand-story"><div><p class="body-copy">${about?'TEKOHÁ reúne velas e produtos artesanais. Formas, texturas e aromas encontram espaço em objetos para os pequenos rituais de cada dia.':'Acenda sobre uma superfície estável e resistente ao calor. Mantenha longe de cortinas, crianças e animais. Nunca deixe a chama sem supervisão. Aguarde o recipiente esfriar antes de tocá-lo ou movê-lo.'}</p>${!about?'<p class="body-copy">As instruções específicas de pavio, duração de uso, composição e validade serão conferidas nas fichas de cada produto antes da venda.</p>':''}<a class="text-link" href="#/loja">Explorar a coleção</a></div><img src="${findProduct(about?'flor-rosa':'pote-pate-165g').images[about?0:1]}" alt="${about?'Vela artesanal rosa em forma de flor':'Vela em pote patê acesa'}"></div></section>`;
  }
  function renderNotFound(){main.innerHTML=`<section class="editorial-page page-shell"><h1 class="display">Página não encontrada</h1>${empty('Vamos voltar à coleção?','O endereço não corresponde a uma página desta prévia.')}</section>`;}
  function route(){
    const raw=(location.hash||'#/').slice(1),split=raw.indexOf('?');let path=split<0?raw:raw.slice(0,split);try{path=decodeURIComponent(path);}catch{path='/404';}
    const params=new URLSearchParams(split<0?'':raw.slice(split+1));
    closeMega();closeMobile();if(lightbox.open)lightbox.close();currentProduct=null;
    if(path==='/'||!path)renderHome();else if(path==='/loja')renderShop(params);else if(path.startsWith('/produto/'))renderProduct(path.slice(9));else if(path==='/aromas')renderAromas();else if(path.startsWith('/aromas/'))renderAromas(path.slice(8));else if(['/entrar','/cadastro','/recuperar-senha'].includes(path))renderAccount(path.slice(1));else if(path==='/sacola')renderBag();else if(path==='/checkout')renderCheckout();else if(['/sobre','/cuidados','/privacidade','/entrega-trocas'].includes(path))renderInformation(path.slice(1));else renderNotFound();
    document.title=`${main.querySelector('h1')?.textContent||'Coleção'} · TEKOHÁ`;window.scrollTo({top:0,behavior:'instant'});header.classList.remove('is-scrolled');
    if(pendingFocus){main.querySelector(pendingFocus)?.focus({preventScroll:true});pendingFocus=null;}
  }
    const menuContent = {
    velas: [
      {title:"Mini velas",links:[["Todas as mini velas",shopUrl("Velas","Mini velas")],["Pote quadrado · em mapeamento",null],["Pote trabalhado · em mapeamento",null],["Latinha · referência","#/produto/vela-latinha-vermelha"]]},
      {title:"Velas de forma",links:[["Todas as formas",shopUrl("Velas","Velas de forma")],["Arco-íris","#/produto/arco-iris"],["Busto","#/produto/busto"],["Mão de Hamsá","#/produto/hamsa"],["Concha","#/produto/concha"],["Rosas e flores",shopUrl("Velas","Velas de forma")]]},
      {title:"Em recipientes",links:[["Todas em recipiente",shopUrl("Velas","Velas em recipiente")],["Flor de cerejeira","#/produto/flor-cerejeira-32g"],["Pote patê 100 g","#/produto/pote-pate-100g"],["Pote patê 165 g","#/produto/pote-pate-165g"],["Ver todas as velas",shopUrl("Velas")]]},
    ],
    sabonetes:[{title:"Sabonetes",links:[["Ver todos",shopUrl("Sabonetes")],["Rosa mosqueta e benjoim","#/produto/sabonete-rosa-mosqueta-benjoim"],["Cedro e argila branca","#/produto/sabonete-cedro-argila-branca"],["Laranja","#/produto/sabonete-laranja"]]}],
    "escalda-pes":[{title:"Escalda-pés",links:[["Ver todos",shopUrl("Escalda-pés")],["Rosa e canela","#/produto/escalda-pes-rosa-canela"],["Louro e eucalipto","#/produto/escalda-pes-louro-eucalipto"],["Cítrico","#/produto/escalda-pes-citrico"]]}],
    incensos:[{title:"Incensos",links:[["Ver todos",shopUrl("Incensos")],["Sândalo","#/produto/incenso-sandalo"],["Cedro e olíbano","#/produto/incenso-cedro-olibano"],["Limão-siciliano","#/produto/incenso-limao-siciliano"]]}],
    aromas:[{title:"Caminhos olfativos",links:[["Todos os aromas","#/aromas"],...aromas.map(a=>[a,`#/aromas/${aromaSlug(a)}`])]}],
    kits:[{title:"Kits & coleções",links:[["Ver todos",shopUrl("Kits")],["Ritual Abraço","#/produto/kit-ritual-abraco"],["Ritual Presença","#/produto/kit-ritual-presenca"],["Cítrico floral","#/produto/kit-citrico-floral"]]}],
  };
  const menuFeature = {velas:"flor-cerejeira-32g",sabonetes:"sabonete-laranja","escalda-pes":"escalda-pes-sal-ervas",incensos:"incenso-sandalo",aromas:"copo-verde-floral",kits:"kit-ritual-presenca"};
  const menuRoutes = {velas:shopUrl('Velas'),sabonetes:shopUrl('Sabonetes'),'escalda-pes':shopUrl('Escalda-pés'),incensos:shopUrl('Incensos'),aromas:'#/aromas',aromatizadores:shopUrl('Aromatizadores'),kits:shopUrl('Kits')};


 menuContent.aromatizadores=[{title:'Aromatizadores',links:[['Ver todos',shopUrl('Aromatizadores')],['Aromatizador para carro','#/produto/aromatizador-carro-6ml']]}];
 menuFeature.aromatizadores='aromatizador-carro-6ml';

  menuContent.aromas=[{title:'Essências da marca',links:aromas.slice(0,8).map(a=>[a,'#/aromas/'+aromaSlug(a)])},{title:'Coleção sensorial',links:aromas.slice(8).map(a=>[a,'#/aromas/'+aromaSlug(a)])}];
  function menuPreviewProduct(url){
    if(!url)return null;
    if(url.startsWith('#/produto/'))return findProduct(url.slice(10));
    if(url.startsWith('#/aromas/'))return filterProducts(products,{aroma:url.slice(9)})[0];
    if(url.startsWith('#/loja'))return filterProducts(products,Object.fromEntries(new URLSearchParams(url.split('?')[1]||'')))[0];
    return null;
  }
  function updateMenuPreview(event){
    const item=event.target.closest('.mega-col a, .mega-col h2, .mega-col .pending');
    if(!item)return;
    const p=menuPreviewProduct(item.getAttribute('href')||item.dataset.previewHref);
    const preview=mega.querySelector('.mega-feature');
    if(!preview)return;
    preview.hidden=!p;
    if(!p)return;
    preview.href=`#/produto/${p.id}`;
    const image=preview.querySelector('img');
    if(image.getAttribute('src')!==p.images[0])image.src=p.images[0];
    image.alt=p.name;
  }
  function openMega(key){
    if(!menuContent[key])return;clearTimeout(closeTimer);currentMega=key;
    document.querySelectorAll('.nav-trigger').forEach(b=>b.setAttribute('aria-expanded',String(b.parentElement.dataset.menu===key)));
    const columns=menuContent[key].map(col=>`<div class="mega-col"><h2 data-preview-href="${escapeHtml(col.links.find(([,url])=>url)?.[1]||'')}">${escapeHtml(col.title)}</h2>${col.links.map(([label,url])=>url?`<a href="${url}">${escapeHtml(label)}</a>`:`<span class="pending">${escapeHtml(label)}</span>`).join('')}</div>`).join('');
    const featured=findProduct(menuFeature[key]);
    mega.innerHTML=`<div class="mega-inner ${menuContent[key].length<3?'compact':''}">${columns}<a class="mega-feature" href="#/produto/${featured.id}"><img src="${featured.images[0]}" alt="${escapeHtml(featured.name)}"></a></div>`;mega.hidden=false;
  }
  function closeMega(){clearTimeout(closeTimer);currentMega=null;mega.hidden=true;document.querySelectorAll('.nav-trigger').forEach(b=>b.setAttribute('aria-expanded','false'));}
  function closeMobile(){mobileMenu.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Abrir menu');document.body.classList.remove('menu-open');main.inert=false;document.querySelector('footer').inert=false;}
  function buildMobile(){
    mobileMenu.innerHTML=`<a href="#/loja">Toda a coleção</a>${Object.entries(menuContent).map(([key,cols])=>`<details><summary>${document.querySelector(`[data-menu="${key}"] .nav-trigger`).textContent}</summary>${cols.map(col=>`<h3>${col.title}</h3>${col.links.filter(([,url])=>url).map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}`).join('')}</details>`).join('')}<a href="#/sobre">Sobre a TEKOHÁ</a><a href="#/entrar">Minha conta</a>`;
  }
  function updateGallery(index){
    if(!currentProduct)return;selectedImage=(index+currentProduct.images.length)%currentProduct.images.length;
    const src=currentProduct.images[selectedImage],alt=imageAlt(currentProduct,selectedImage);
    document.getElementById('detailMainImage').src=src;document.getElementById('detailMainImage').alt=alt;
    document.querySelectorAll('.detail-thumb').forEach(b=>{const active=Number(b.dataset.imageIndex)===selectedImage;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    lightboxImage.src=src;lightboxImage.alt=alt;document.getElementById('imagePosition').textContent=`${selectedImage+1} / ${currentProduct.images.length} · Clique para aproximar`;
    zoomToggle.classList.remove('is-zoomed');zoomToggle.setAttribute('aria-pressed','false');zoomToggle.setAttribute('aria-label','Aproximar imagem');
  }
  function updateBagCount(){document.querySelector('.bag-count').textContent=summarize(bag,products).count;}
  document.querySelectorAll('.nav-item').forEach(item=>{
    item.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')openMega(item.dataset.menu);});
    item.querySelector('button').addEventListener('click',()=>{closeMega();location.hash=menuRoutes[item.dataset.menu];});
    item.querySelector('button').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openMega(item.dataset.menu);mega.querySelector('a')?.focus();}});
  });
  header.addEventListener('pointerenter',()=>clearTimeout(closeTimer));header.addEventListener('pointerleave',()=>{closeTimer=setTimeout(closeMega,160);});
  mega.addEventListener('pointerover',updateMenuPreview);
  mega.addEventListener('focusin',updateMenuPreview);
  header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))closeMega();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(currentMega){const key=currentMega;closeMega();document.querySelector(`[data-menu="${key}"] button`).focus();}if(!mobileMenu.hidden){closeMobile();menuToggle.focus();}}});
  document.addEventListener('click',e=>{if(!header.contains(e.target))closeMega();});
  menuToggle.addEventListener('click',()=>{const open=mobileMenu.hidden;mobileMenu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');document.body.classList.toggle('menu-open',open);main.inert=open;document.querySelector('footer').inert=open;});
  mobileMenu.addEventListener('click',e=>{if(e.target.closest('a'))closeMobile();});
  document.getElementById('accountButton').addEventListener('click',()=>location.hash='#/entrar');document.getElementById('bagButton').addEventListener('click',()=>location.hash='#/sacola');
  document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus();});
  lightbox.querySelector('[data-close-dialog]').addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
  lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();updateGallery(selectedImage+(e.key==='ArrowRight'?1:-1));}});
  document.getElementById('previousImage').addEventListener('click',()=>updateGallery(selectedImage-1));document.getElementById('nextImage').addEventListener('click',()=>updateGallery(selectedImage+1));
  zoomToggle.addEventListener('click',()=>{const enlarged=zoomToggle.classList.toggle('is-zoomed');zoomToggle.setAttribute('aria-pressed',String(enlarged));zoomToggle.setAttribute('aria-label',enlarged?'Afastar imagem':'Aproximar imagem');});
  main.addEventListener('pointerover',updateAromaPreview);
  main.addEventListener('focusin',updateAromaPreview);
  main.addEventListener('click',e=>{
    const cat=e.target.closest('[data-category]');if(cat){pendingFocus=`[data-category="${cat.dataset.category}"]`;location.hash=shopUrl(cat.dataset.category==='Todos'?null:cat.dataset.category);return;}
    if(e.target.closest('#clearFilters')){location.hash='#/loja';return;}
    const thumb=e.target.closest('[data-image-index]');if(thumb){updateGallery(Number(thumb.dataset.imageIndex));return;}
    if(e.target.closest('#zoomButton')){updateGallery(selectedImage);lightbox.showModal();return;}
    if(e.target.closest('#personalizedToggle')&&currentProduct){personalized=!personalized;document.getElementById('purchaseArea').innerHTML=purchaseArea(currentProduct);document.getElementById('personalizedToggle').focus();return;}
    const pack=e.target.closest('[data-pack]');if(pack&&currentProduct){selectedPack=Number(pack.dataset.pack);document.getElementById('purchaseArea').innerHTML=purchaseArea(currentProduct);document.querySelector(`[data-pack="${selectedPack}"]`).focus();return;}
    const qty=e.target.closest('[data-quantity]');if(qty){const change=Number(qty.dataset.quantity);if(qty.dataset.context==='product'){quantity=Math.max(1,Math.min(20,quantity+change));document.getElementById('purchaseArea').innerHTML=purchaseArea(currentProduct);document.querySelector(`[data-quantity="${change}"]`)?.focus();}else{const row=bag.find(r=>r.key===qty.dataset.key);if(row)row.quantity=Math.max(1,Math.min(20,row.quantity+change));const y=window.scrollY;renderBag();updateBagCount();window.scrollTo(0,y);main.querySelector(`[data-key="${qty.dataset.key}"][data-quantity="${change}"]`)?.focus();}return;}
    const remove=e.target.closest('[data-remove]');if(remove){const at=bag.findIndex(r=>r.key===remove.dataset.remove);if(at>=0)bag.splice(at,1);renderBag();updateBagCount();main.querySelector('h1').setAttribute('tabindex','-1');main.querySelector('h1').focus();return;}
    if(e.target.closest('#addToBag')&&currentProduct){try{addToBag(bag,products,currentProduct.id,selectedPack,quantity,personalized);updateBagCount();document.getElementById('purchaseStatus').innerHTML='Adicionado à seleção. <a href="#/sacola">Ver sacola</a>';}catch(error){document.getElementById('purchaseStatus').textContent=error.message;}}
  });
  main.addEventListener('change',e=>{if(e.target.matches('[data-facet]')){const params=routeParams();pendingFocus=`[data-facet="${e.target.dataset.facet}"]`;e.target.value?params.set(e.target.dataset.facet,e.target.value):params.delete(e.target.dataset.facet);location.hash='#/loja?'+params.toString();}});
  main.addEventListener('keydown',e=>{const thumb=e.target.closest('[data-image-index]');if(thumb&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();updateGallery(selectedImage+(e.key==='ArrowRight'?1:-1));main.querySelector(`[data-image-index="${selectedImage}"]`).focus();}});
  window.addEventListener('hashchange',route);window.addEventListener('scroll',()=>header.classList.toggle('is-scrolled',window.scrollY>20),{passive:true});
  matchMedia('(min-width:801px)').addEventListener('change',e=>{if(e.matches)closeMobile();});
  buildMobile();route();
})();
