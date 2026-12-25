// A single Reed actor, hit area and objective stay live. Other rounds live in
// the existing tab checkpoint, so old saves without a queue still work.
export function startRounds(missions){
  const rounds=missions.filter(m=>m.id==='archive')
  if(rounds.length<2)return {missions,steps:{}}
  return {missions:missions.filter(m=>m.id!=='archive'||m===rounds[0]),
    steps:{pending:rounds.slice(1),filed:[]}}
}

export function fileRound(game,m){
  const {steps}=game
  if(m.id!=='archive'||!steps.pending?.length)return false
  const slot=game.missions.indexOf(m)
  if(slot<0)return false
  steps.filed.push({mission:m,missed:steps.archiveDesk?.missed.length||0})
  game.missions[slot]=steps.pending.shift()
  delete steps.archiveDesk
  steps.archive=0
  return true
}

export function progress({missions,steps,done}){
  const filed=steps.filed?.length||0
  return {solved:done.length+filed,total:missions.length+filed+(steps.pending?.length||0)}
}
