// Match the subject and the whole predicate, not just two keywords in a window.
const device=/\b(?:RAM|SSD|HDD|hard\s+(?:disk\s+)?drive|solid[\s‐‑-]state\s+drive|flash\s+drive)\b|固態硬碟|固態硬盤|硬碟機?|隨身碟|快閃磁碟|隨機存取記憶體/gi
const ram=/^(?:ram|隨機存取記憶體)$/i
const power=/(?:when|if|once|after|whenever) (?:the )?(?:power (?:is |gets )?(?:off|lost|removed|cut|shut off|turned off|switched off|disconnected)|power (?:fails|goes (?:out|off))|(?:computer|device|system) (?:is (?:turned|switched|powered) off|shuts down))|without (?:electricity|power|a power supply)|(?:during|after|on|upon) (?:a )?(?:power (?:cut|loss|failure|outage)|shutdown)|(?:when|after) powered off/
const powerZh=/(?:當)?(?:電腦|裝置)?(?:斷電|停電|關機|切斷電源|關閉電源|電源關閉|電源被切斷|電源中斷|失去電源|沒有電源|無電源|失去供電|沒有供電|電力中斷|電源切斷)(?:時|之後|後|的情況下)?/
const qualifier=/\b(?:may|might|can sometimes|perhaps|sometimes|probably|possibly|unless|except|only if|or|unlikely|false|incorrect|never|neither|nor)\b|可能|或許|有時|不一定|未必|除非|錯誤|不會不|並非|不是|未能|無法|不具|[?？]/i
const object='(?:(?:its|the|all|stored|saved|unsaved|working|temporary|their|user) )*(?:contents?|data|files?|information|memory)'
const loss=new RegExp(`^(?:loses?|clears?|forgets?) ${object}$|^${object} (?:is |are )?(?:lost|erased|cleared|disappears?)$`)
const keep=new RegExp(`^(?:keeps?|retains?|preserves?|stores?) ${object}$|^${object} (?:remains?|survives?|is retained|are retained|stays? saved)$`)

function claim(raw,sharedPower) {
  const labels=[...raw.matchAll(device)]
  if (labels.length!==1||qualifier.test(raw)) return
  const {0:label,index}=labels[0]
  if (label.length>32) return
  if (!ram.test(label)&&/\bunsaved\b|未儲存/i.test(raw)) return
  const clean=s=>s.toLowerCase().replace(/\s+/g,' ').trim()
  let before=clean(raw.slice(0,index)),after=clean(raw.slice(index+label.length))
  const hasPower=sharedPower||power.test(before)||power.test(after)||powerZh.test(before)||powerZh.test(after)
  const strip=s=>s.replace(/\beven (?=without |when |after )/,'').replace(power,'').replace(powerZh,'').replace(/[,，:：]/g,' ').replace(/\s+/g,' ').trim()
  before=strip(before).replace(/(?:^| )(?:(?:while|whereas|but) )?(?:an?|the)$/,'')
  after=strip(after).replace(/^(?:memory|storage|drive|disk|device)\b\s*/,'')
    .replace(/^doesn['’]t /,'not ').replace(/^(?:is a |is an |is |remains |will |does )/,'').trim()
  if (before&&!/^(?:data|files|contents|information) (?:in|on)$/.test(before)) return
  if (before) after=before.split(' ')[0]+' '+after
  const zh=after.replace(/\s/g,'').replace(/^(?:的)?(?:資料|數據|內容)(?=會|將|仍|不會|在)/,'').replace(/^(?:是|屬於|為|則是|在|於)/,'')
  let kind
  if (/^volatile(?: memory| storage)?$/.test(after)||/^(?:易失|揮發)性(?:的|記憶體|儲存裝置)?$/.test(zh)) kind='volatile'
  else if (/^non[ ‐‑-]?volatile(?: memory| storage)?$/.test(after)||/^非(?:易失|揮發)性(?:的|記憶體|儲存裝置)?$/.test(zh)) kind='persistent'
  else if (hasPower) {
    const fact=zh.replace(/^(?:時|後)?(?:就|便|仍然|仍|還|也|會|將|能|可以|可)*/,'')
    if (/^can (?:keep|retain|preserve) /.test(after)) after=after.slice(4)
    const negative=after.startsWith('not ')
    const positive=negative?after.slice(4):after
    if (loss.test(positive)) kind=negative?'persistent':'volatile'
    if (keep.test(positive)) kind=negative?'volatile':'persistent'
    const mentioned=/(?:資料|數據|內容|檔案)/.test(raw)
    if (mentioned&&/^(?:失去|丟失|遺失|清除|消失|流失|被清除|不再保留)(?:所有|其|儲存的|未儲存的|暫存的)*(?:資料|數據|內容|檔案)?$/.test(fact)) kind='volatile'
    if (mentioned&&/^(?:保留|保存|儲存|留存|不會失去|不會遺失|不會丟失|不會消失|不會被清除)(?:所有|其|已儲存的|儲存的|已保存的)*(?:資料|數據|內容|檔案)?$/.test(fact)) kind='persistent'
  }
  if (kind && (kind==='volatile')===ram.test(label)) return {label,kind,hasPower}
}

export function memoryEvidence(units) {
  const options=[]
  let previous
  for (const unit of units) {
    // Split a contrast only at a second subject, never at a power-condition comma.
    if (unit.question||!unit.text.match(device)) {previous=undefined;continue}
    const split=unit.text.split(/[;；]|,?\s+\b(?:but|whereas|while|and)\s+|[,，]?\s*(?:而|但)|[,，]\s*(?=(?:(?:an?|the)\s+)?(?:ram\b|ssd\b|hdd\b|hard drive|flash drive|solid[ -]state drive|固態硬碟|硬碟|隨身碟|斷電|停電))/i)
    const sharedPower=!split[0].match(device)&&(power.test(split[0].toLowerCase())||powerZh.test(split[0]))
    const clauses=sharedPower?[split.slice(0,2).join(', '),...split.slice(2)]:split
    if (clauses.length>2||!clauses[0].match(device)) return []
    const facts=clauses.map(clause=>claim(clause,sharedPower))
    // A coordinated second predicate can only reinforce the very same fact.
    if (clauses.length===2&&!clauses[1].match(device)) {
      if (!facts[0]||!claim(facts[0].label+' '+clauses[1],sharedPower)) return []
      facts.pop()
    }
    if (facts.length===2) previous=undefined
    for (const [index,fact] of facts.entries()) {
      if (!fact) {
        // An unverified competing claim invalidates this paragraph's pair.
        if (facts.length>1||/volatile|persistent|power|loses?|keeps?|retains?|易失|揮發|斷電|電源|保留|失去/i.test(clauses[index])) return []
        previous=undefined
        continue
      }
      if (previous&&previous.kind!==fact.kind) {
        if (previous.hasPower!==fact.hasPower) return []
        options.push({first:previous.unit,last:unit,[previous.kind]:previous.label,[fact.kind]:fact.label,
          quality:previous.hasPower&&fact.hasPower?2:1})
        previous=undefined
      } else if (previous) return []
      else previous={...fact,unit}
    }
  }
  return options
}
