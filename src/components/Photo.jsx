import { cropFor } from '../lib/themes';

/**
 * Greyscale, cover-fit photo that fills its parent.
 * `slot` looks up saved framing (zoom and pan) and any replacement image.
 */
export default function Photo({ src, alt = '', slot, circle = false }) {
  const crop = slot ? cropFor(slot) : null;
  const url = (crop && crop.src) || src;
  const style = crop ? { transform: `translate(${crop.x}%, ${crop.y}%) scale(${crop.s})` } : undefined;
  return (
    <div className={'photo' + (circle ? ' photo--circle' : '')}>
      {url ? <img src={url} alt={alt} style={style} loading="lazy" /> : <span className="photo__empty">{alt}</span>}
    </div>
  );
}
