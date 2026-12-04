/* Local preview only. Server-side offer/stock validation is required before sales. */
(() => {
  const money = cents => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
  const slug = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const unitPrice = p => p.offers.find(o=>o.pack===1)?.cents ?? null;
  function filterProducts(products, filters) {
    const result=products.filter(p=> (!filters.categoria || filters.categoria==='Todos' || p.category===filters.categoria)
      && (!filters.formato || p.family===filters.formato)
      && (!filters.aroma || p.aromas.some(a=>slug(a)===filters.aroma))
      && (!filters.medida || p.measure===filters.medida)
      && (!filters.colecao || p.collection===filters.colecao)
      && (!filters.peca || p.id===filters.peca)
      && (!filters.oferta || p.offers.some(o=>filters.oferta==='unidade'?o.pack===1:o.pack>1))
      && (!filters.preco || (unitPrice(p)!==null && (filters.preco==='ate-40'?unitPrice(p)<=4000:unitPrice(p)>4000))));
    if(filters.ordem==='nome')result.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    if(['menor-preco','maior-preco'].includes(filters.ordem)) result.sort((a,b)=>{
      const x=unitPrice(a),y=unitPrice(b);if(x===null)return y===null?0:1;if(y===null)return -1;
      return filters.ordem==='menor-preco'?x-y:y-x;
    });
    return result;
  }
  function addToBag(bag, products, id, pack, quantity, personalized=false) {
    const product=products.find(p=>p.id===id);
    const offer=product?.offers.find(o=>o.pack===pack);
    if(!offer || !Number.isSafeInteger(quantity) || quantity<1 || quantity>20)throw new Error('Oferta ou quantidade inválida.');
    const key=id+':'+pack+(personalized?':personalizado':''), existing=bag.find(row=>row.key===key);
    if(existing && existing.quantity+quantity>20)throw new Error('Limite de 20 pacotes por seleção nesta prévia.');
    if(existing)existing.quantity+=quantity;else bag.push({key,id,pack,quantity,personalized});
    return bag;
  }
  function pickPreview(candidates, previousId, random=Math.random){
    if(!candidates.length)return null;
    const alternatives=candidates.filter(p=>p.id!==previousId);
    const pool=alternatives.length?alternatives:candidates;
    return pool[Math.floor(random()*pool.length)];
  }
  function summarize(bag,products){
    const lines=bag.map(row=>{const product=products.find(p=>p.id===row.id);const offer=product?.offers.find(o=>o.pack===row.pack);if(!offer || !Number.isSafeInteger(row.quantity) || row.quantity<1 || row.quantity>20)throw new Error('Item inválido.');return {...row,product,cents:offer.cents*row.quantity,units:row.pack*row.quantity};});
    return {lines,total:lines.reduce((n,r)=>n+r.cents,0),units:lines.reduce((n,r)=>n+r.units,0),count:lines.reduce((n,r)=>n+r.quantity,0)};
  }
  window.TEKOHA_MODEL={money,slug,unitPrice,filterProducts,addToBag,summarize,pickPreview};
})();
