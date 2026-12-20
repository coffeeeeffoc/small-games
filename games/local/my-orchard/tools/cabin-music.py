"""Render the original cabin loops. Needs NumPy and an FFmpeg executable."""
from pathlib import Path
import subprocess
import numpy as np

OUT = Path(__file__).resolve().parents[1] / "creator" / "art"
RATE = 24000
rng = np.random.default_rng(47)
tau = np.pi*2


def loop(bus, time, wave):
    i = round(time*RATE) % len(bus)
    n = min(len(wave), len(bus)-i)
    bus[i:i+n] += wave[:n]
    bus[:len(wave)-n] += wave[n:]


def render(name, bus, level):
    # Circular early reflections and a diffuse, spectrally soft tail.
    mix = bus.copy()
    for delay, gain in [(.061, .11), (.093, .076), (.152, .052), (.218, .035)]:
        mix += gain*np.roll(bus, round(RATE*delay))
    for _ in range(96):
        delay = rng.uniform(.13, 2.18)
        mix += np.roll(bus, round(RATE*delay))*rng.uniform(-1, 1)*np.exp(-delay*2)*.089
    mix = np.tanh(mix/np.abs(mix).max()*1.21)*level
    subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE),
                    "-ac", "1", "-i", "-", "-b:a", "48k", "-y", str(OUT/(name+".mp3"))],
                   input=np.round(mix*32767).astype("<i2").tobytes(), check=True)


def strings(name, beat, chords, melody, flute):
    bus = np.zeros(round(len(chords)*4*beat*RATE))

    def play(at, key, strength, lead=False):
        t = np.arange(round(5.1*RATE))/RATE
        pitch = 440*2**((key-69)/12)
        if lead and flute:
            # Breath, a slight scoop, then restrained vibrato.
            a = tau*pitch*t-.8*(1-np.exp(-t*35))+.11*np.sin(tau*4.63*t)*np.minimum(t*2, 1)
            env = (1-np.exp(-t*10))*np.exp(-1.35*t)
            env *= 1/(1+np.exp((t-1.63)*9))
            wave = (np.sin(a)+.114*np.sin(a*2)+.042*np.sin(a*3)+rng.normal(0,.013,len(t)))*env
        else:
            wave = np.zeros(len(t))
            for i, weight in enumerate([1,.44,.156,.071,.025,.019,.008], start=1):
                f = pitch*i*(1+.00014*i*i)
                phase = rng.uniform(0, tau)
                env = np.exp(-t*(.86+.34*i+pitch*.00019))*(1-np.exp(-t*(135 if flute else 69)))
                wave += weight*env*(np.sin(tau*f*t+phase)+.35*np.sin(tau*(f+.61)*t+phase))
        loop(bus, beat*at+rng.uniform(-.019,.019), wave*strength)

    for bar, notes in enumerate(chords):
        for i, n in enumerate(notes):
            play(bar*4+[0,.97,1.51,2.48,3.19][i],n,[.64,.32,.28,.33,.25][i])
        for start, key in melody[bar]:
            play(bar*4+start,key,.57 if flute else .53,True)
    render(name, bus, .43)


def birds():
    bus = np.zeros(31*RATE)
    # Phrases of asymmetric whistles and trills, separated by open air.
    for offset, pitch, gain in [(1.4,2150,.41),(4.35,2890,.167),(6.61,2410,.26),
                                (12.9,1790,.37),(14.22,2102,.25),(19.1,2833,.22),
                                (22.89,1816,.32),(26.66,3026,.128)]:
        for j in range(int(rng.integers(3,7))):
            width = rng.uniform(.066,.241)
            t = np.arange(round(RATE*width))/RATE
            x = t/width
            root = pitch*rng.uniform(.81,1.1)
            freq = root*(1+.23*np.sin(x*3.27)+rng.uniform(-.29,.34)*x+.04*np.sin(t*156))
            phase = np.cumsum(freq*tau/RATE)
            signal = (np.sin(phase)+.106*np.cos(phase*2))*np.sin(x*np.pi)**1.37
            loop(bus, offset, signal*rng.uniform(.73,1)*gain)
            offset += width+rng.uniform(.023,.139)
    # A distant low double coo.
    for offset in (8.9,10.28,17.21,28.4):
        for when, root in [(0,527),(.38,419)]:
            t = np.arange(round(.43*RATE))/RATE
            loop(bus,offset+when,.081*np.sin(tau*(root*t-21*t*t))*np.sin(t*np.pi/.43)**1.87)
    render("warblers", bus, .158)


strings("willow", 1.04, [
    (50,57,64,66,69),(47,54,62,66,62),(43,50,59,62,66),(45,52,61,64,69),
    (47,54,62,69,66),(42,49,57,61,66),(43,50,59,62,69),(45,52,62,64,61)],
    [[(.1,74),(1.42,76),(2,78)],[(.52,81),(2,78),(3,74)],[(.48,71),(1.46,74),(2.49,76)],
     [(.2,73),(2,69)],[(0,74),(1.53,78),(2.04,81)],[(.39,83),(1.93,81),(3.1,78)],
     [(.6,76),(1.54,74),(2.47,71)],[(.28,69),(2.02,76)]], False)
strings("reed", 1.23, [
    (48,55,62,64),(45,52,60,67),(41,48,57,64),(43,50,55,62),
    (48,55,60,67),(45,52,60,64),(41,48,57,60),(43,50,57,62)],
    [[(.4,67),(2.1,69)],[(0,72),(1.6,76),(2.5,74)],[(.48,72),(2.2,69)],
     [(.11,67)],[(.1,72),(1.28,74),(2.5,79)],[(.22,76),(2.36,72)],
     [(.32,69),(1.65,67),(2.71,64)],[(.02,62),(2,67)]], True)
birds()
