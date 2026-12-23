function scoreLink() {
  const bytes = [Number($('bpm').value), $('mood').selectedIndex, $('feel').selectedIndex];
  const name = new TextEncoder().encode(name7());
  bytes.push(name.length, ...name);
  for (const id of selected) {
    bytes.push(order.indexOf(id), tracks[id].events.length >> 8, tracks[id].events.length & 255);
    let last = 0;
    for (const event of tracks[id].events) {
      const ms = Math.round(event.t * 1000);
      if (ms > 120000 || ms < last) return null;
      let value = (ms - last) * 3 + event.note;
      last = ms;
      while (value >= 128) {
        bytes.push((value & 127) | 128);
        value >>>= 7;
      }
      bytes.push(value);
      if (bytes.length > 950) return null;
    }
  }
  return location.origin + location.pathname + '#v1-' +
    btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}
function restoreScore() {
  if (!location.hash.startsWith('#v1-')) return;
  try {
    const encoded = location.hash.slice(4);
    if (encoded.length > 1300) throw Error();
    const data = Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0));
    const [tempo, mood, feel, length] = data;
    if (![82,96,112].includes(tempo) || mood > 3 || feel > 1 || length > 60) throw Error();
    const name = new TextDecoder().decode(data.slice(4,4+length));
    let pos = 4 + length;
    const ids = [], parts = {};
    while (pos < data.length) {
      const id = order[data[pos++]];
      if (!id || parts[id]) throw Error();
      ids.push(id);
      const events = [];
      let ms = 0;
      const count = data[pos++] * 256 + data[pos++];
      for (let j = 0; j < count; j++) {
        let value = 0, shift = 0, byte;
        do {
          if (pos >= data.length || shift > 14) throw Error();
          byte = data[pos++];
          value |= (byte & 127) << shift;
          shift += 7;
        } while (byte & 128);
        ms += Math.floor(value / 3);
        if (ms > 120000) throw Error();
        const note = value % 3;
        events.push({t:ms/1000, note, freq:instruments[id].freq[note]});
      }
      if (!events.length) throw Error();
      parts[id] = {events, duration:ms/1000+.3, done:true};
    }
    if (ids.length < 3) throw Error();
    selected = ids;
    tracks = parts;
    $('mood').selectedIndex = mood;
    $('feel').selectedIndex = feel;
    $('bpm').value = String(tempo);
    title7.value = name;
    title7.dataset.named = 'yes';
    paintOptions10();
    $('composeBtn').disabled = false;
    $('composeBtn').click();
  } catch {
    toast('乐曲链接不完整，请重新扫码');
  }
}
restoreScore();
