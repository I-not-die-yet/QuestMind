// A closed vocabulary and directed edges constrain, but never supply, evidence.
// Keys are only for matching. The actual spelling always comes from the page.
const names = {
  clover:'clover', lettuce:'lettuce', lizard:'lizard|lizards', tuna:'tuna',
  grass:'grass|grasses|草|青草|牧草|野草', plant:'plant|plants|green plants|植物|綠色植物',
  leaf:'leaf|leaves|樹葉|葉子', wheat:'wheat|小麥', grain:'grain|grains|穀物',
  algae:'algae|藻類|水藻', phyto:'phytoplankton|浮游植物', zoo:'zooplankton|浮游動物',
  krill:'krill|磷蝦', fish:'fish|small fish|小魚|魚', bigfish:'large fish|big fish|大魚',
  heron:'heron|herons|蒼鷺', shark:'shark|sharks|鯊魚', whale:'whale|whales|鯨魚',
  rabbit:'rabbit|rabbits|兔子|兔|野兔', mouse:'mouse|mice|老鼠|田鼠',
  hopper:'grasshopper|grasshoppers|草蜢|蚱蜢|蝗蟲', caterpillar:'caterpillar|caterpillars|毛蟲|毛毛蟲',
  frog:'frog|frogs|青蛙|蛙', bird:'bird|birds|small bird|small birds|小鳥|鳥',
  snake:'snake|snakes|蛇', fox:'fox|foxes|狐狸|狐', owl:'owl|owls|貓頭鷹',
  hawk:'hawk|hawks|鷹|老鷹', eagle:'eagle|eagles|金鵰|鵰', deer:'deer|鹿',
  zebra:'zebra|zebras|斑馬', lion:'lion|lions|獅子|獅', wolf:'wolf|wolves|狼'
}
const consumers = {
  clover:['rabbit','hopper'], lettuce:['rabbit','caterpillar'], lizard:['hawk','snake'],
  grass:['rabbit','mouse','hopper','deer','zebra'], plant:['caterpillar','rabbit','mouse','hopper','deer'],
  leaf:['caterpillar','rabbit','deer','hopper'], wheat:['mouse','bird','hopper'], grain:['mouse','bird'],
  algae:['zoo','krill','fish'], phyto:['zoo','krill'], zoo:['fish','krill'], krill:['fish','whale'],
  fish:['bigfish','tuna','heron','eagle','shark'], bigfish:['shark','eagle'], rabbit:['fox','hawk','eagle','owl','wolf'],
  mouse:['snake','fox','hawk','owl','eagle'], hopper:['frog','bird','lizard'], caterpillar:['bird','frog'],
  frog:['snake','hawk','heron','owl'], bird:['snake','hawk','fox','owl','eagle'], snake:['hawk','eagle','owl'],
  deer:['wolf','lion'], zebra:['lion']
}
const producers = new Set(['clover','lettuce','grass','plant','leaf','grain','wheat','algae','phyto'])
const aliases = new Map(Object.entries(names).flatMap(([key,list])=>list.split('|').map(s=>[s,key])))
// Use the same vocabulary for the artwork as for matching a passage.
export const speciesKey=label=>aliases.get(label.toLowerCase().replace(/\s+/g,' '))
const heading = /^(?:(?:an? |the |example )?food[ -]chain(?: example| is)?\b|食物鏈(?:例子|示例|是|為)?)\s*[:：]?\s*/i
const arrow = /→|->/
const feeding = /\b(?:eats?|eaten|feeds? on|preys? on|consumes?|consumed)\b|捕食|吃|為食/

function organism(raw) {
  const label=raw.trim().replace(/^(?:a|an|the)\s+/i,'')
  const key=speciesKey(label)
  return key && label.length<=32 ? {key,label} : null
}

function relation(clause) {
  const s=clause.replace(/\s+/g,' ').trim()
  const active=s.match(/^(.+?)(?: (?:eats?|feeds? on|preys? on|consumes?) |捕食|吃掉|吃)(.+)$/i)||s.match(/^(.+?)以(.+?)為食$/)
  const passive=s.match(/^(.+?) (?:is|are) (?:eaten|consumed) by (.+)$/i)||s.match(/^(.+?)被(.+?)(?:吃掉|捕食|吃)$/)
  if (passive) return [organism(passive[1]),organism(passive[2])]
  if (active) return [organism(active[2]),organism(active[1])]
}

function supported(nodes) {
  return nodes.length>=3 && nodes.length<=4 && nodes.every(Boolean) && producers.has(nodes[0].key) &&
    new Set(nodes.map(n=>n.key)).size===nodes.length &&
    nodes.slice(1).every((n,i)=>consumers[nodes[i].key]?.includes(n.key))
}

function prose(clauses) {
  // Accept either sentence order, but never reverse an edge to make it fit.
  const edges=[]
  for (const clause of clauses) {
    const relative=clause.match(/^which (?:is|are) eaten by (.+)$/i)
    if (relative&&edges.length===1&&/\b(?:is|are) eaten by\b/i.test(clauses[0])) {
      edges.push([edges[0]?.[1],organism(relative[1])])
    } else edges.push(relation(clause))
  }
  if (edges.length<2||edges.length>3||edges.some(e=>!e||!e.every(Boolean))) return
  const first=edges.find(([food])=>producers.has(food.key))
  if (!first) return
  const nodes=[...first]
  while (nodes.length<=edges.length) {
    const next=edges.find(([food])=>food.key===nodes.at(-1).key)
    if (!next) return
    nodes.push(next[1])
  }
  if (supported(nodes)) return nodes
}

export function chainEvidence(units) {
  if (units.some(u=>/(?:predator|consumer|hunter)\s+(?:points?\s+)?(?:to|towards?)\s+(?:the )?(?:prey|food|producer)|arrows?.{0,30}(?:reversed|backwards|eats\b)|(?:捕食者|消費者)(?:指向|到)(?:獵物|食物|生產者)|箭(?:頭|咀).{0,12}(?:相反|反向|代表吃)/i.test(u.text))) return []
  const options=[],singles=[]
  let conflict=false
  for (let i=0;i<units.length;i++) {
    const first=units[i]
    let text=first.text
    const context=heading.test(text)
    if (context && !text.replace(heading,'') && units[i+1]) text+=' '+units[++i].text
    if (arrow.test(text)||context) {
      while (units[i+1] && (/(?:→|->)$/.test(text)||/^(?:→|->)/.test(units[i+1].text))) {
        if (text.length>600) return []
        text+=' '+units[++i].text
      }
      if (arrow.test(text)) {
        const nodes=text.replace(heading,'').split(arrow).map(organism)
        if (context&&supported(nodes)) options.push({first,last:units[i],chain:nodes.map(n=>n.label),quality:2})
        else if (context||nodes.every(Boolean)&&!supported(nodes)) conflict=true
        continue
      }
    }
    if (!feeding.test(text.toLowerCase())) continue
    const sentences=[text.replace(heading,'')]
    while (i+1<units.length && feeding.test(units[i+1].text.toLowerCase()) && !heading.test(units[i+1].text)) {
      sentences.push(units[++i].text)
    }
    const clauses=sentences.flatMap(s=>s.split(/,\s*(?:and\s+)?|\s+and\s+|[，；;]/i).map(x=>x.trim()))
    const nodes=prose(clauses)
    if (nodes) options.push({first,last:units[i],chain:nodes.map(n=>n.label),quality:1})
    else if (clauses.length===1&&relation(clauses[0])?.every(Boolean)) singles.push(relation(clauses[0]))
    else conflict=true
  }
  // A separate assertion may confirm an existing link, not change its direction.
  const links=new Set()
  for (const {chain} of options) for (let i=1;i<chain.length;i++) {
    links.add(organism(chain[i-1]).key+':'+organism(chain[i]).key)
  }
  if (singles.some(([a,b])=>!links.has(a.key+':'+b.key))) return []
  return conflict?[]:options
}
