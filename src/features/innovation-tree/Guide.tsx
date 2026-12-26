import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Play, X } from 'lucide-react';
import { guides, type Guide } from './guides';

export function Video({ video, caption }: Pick<Guide, 'video' | 'caption'>) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const external = 'https://www.youtube.com/watch?v=' + video;
  // Files opened directly cannot supply the origin required by the embedded player.
  const inline = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
  const cover = (
    <>
      {!failed && (
        <img
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          src={'https://i.ytimg.com/vi/' + video + '/hqdefault.jpg'}
          alt=""
          onError={() => setFailed(true)}
        />
      )}
      <span className="play">
        <Play size={22} fill="currentColor" />
      </span>
      <span className="video-label">{failed || !inline ? 'Watch online' : 'Video guide'}</span>
    </>
  );
  return (
    <figure className="lesson-film">
      {loaded ? (
        <iframe
          className="film-frame"
          title={caption}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          src={'https://www.youtube-nocookie.com/embed/' + video}
        />
      ) : inline ? (
        <button
          className="film-frame"
          aria-label={'Load video · ' + caption}
          onClick={() => setLoaded(true)}
        >
          {cover}
        </button>
      ) : (
        <a
          href={external}
          className="film-frame"
          target="_blank"
          rel="noreferrer"
          aria-label={'Watch on YouTube · ' + caption}
        >
          {cover}
        </a>
      )}
      <figcaption>
        <strong>{caption}</strong>
        <div>
          <a target="_blank" rel="noreferrer" href={external}>
            Watch on YouTube <ArrowUpRight size={14} />
          </a>
          {loaded && (
            <button onClick={() => setLoaded(false)}>
              <X size={13} /> Close video
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

export function GuideIntro({ id }: { id: string }) {
  const guide = guides[id];
  return (
    <section className="lesson-intro" aria-label="Quick explanation">
      <div>
        <div className="micro">What it does</div>
        <h2>{guide.what}</h2>
        <h3>Where you’d use it</h3>
        <p>{guide.where}</p>
        <div className="micro">Quick example</div>
        <div className="lesson-example">
          <span>{guide.input}</span>
          <ArrowRight size={19} aria-label="leads to" />
          <span>{guide.output}</span>
        </div>
      </div>
      <Video {...guide} />
    </section>
  );
}
