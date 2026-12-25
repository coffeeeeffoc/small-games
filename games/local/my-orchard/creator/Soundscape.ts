export const outdoors = ['garden', 'canopy', 'orchard-waltz'];
export const indoors = ['willow', 'reed', 'orchard-waltz'];
export const insects = ['crickets', 'meadow-night', 'chirrup'];

export function nextTrack(names: string[], current: string, avoid = '') {
  const others = names.filter((n) => n !== current && n !== avoid);
  return others[Math.floor(Math.random() * others.length)];
}

export const gain = (name: string) => (name === 'reed' || name === 'willow' ? 0.56 : 1);

// Keep scene changes separate from button redraws, the keyboard, and
// background/resume events. Each layer advances on its own natural end.
export class Soundscape {
  garden = '';
  room = '';
  insect = '';
  music = true;
  ambience = true;
  enterRoom() {
    this.room = nextTrack(indoors, this.room, this.garden);
    this.insect = nextTrack(insects, this.insect);
    this.music = this.ambience = true;
  }
  nextRoom() {
    this.room = nextTrack(indoors, this.room);
    this.music = true;
  }
  nextOutdoor() {
    this.garden = nextTrack(outdoors, this.garden);
  }
  ended(name: string, cabin: boolean) {
    if (cabin && name === this.room && this.music) this.nextRoom();
    else if (cabin && name === this.insect && this.ambience)
      this.insect = nextTrack(insects, this.insect);
    else if (!cabin && name === this.garden) this.nextOutdoor();
    else return false;
    return true;
  }
}
