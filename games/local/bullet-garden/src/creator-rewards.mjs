// GardenSession owns the reward rules. The channel host alone owns playback.
export function creatorRewards(port) {
  return {
    get available() {
      return port?.available === true && typeof port.offer === 'function';
    },
    async show({ opportunityId, placement }) {
      if (!this.available || !['revive','supply'].includes(placement) ||
          opportunityId !== 'bullet-garden:' + placement) return {status:'unavailable'};
      return port.offer({id:opportunityId,reward:{kind:placement}});
    },
    cancel() { port?.cancel?.(); },
    dispose() { port?.dispose?.(); },
  };
}
