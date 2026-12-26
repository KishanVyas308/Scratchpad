import { useLocation, Link } from 'react-router-dom';
import { Tree } from './Tree';
import { Story } from './Story';
import { resolve, useRestore } from './journey';
import { TransformerWorldPage } from '../transformer-world/TransformerWorldPage';
import { ArchitectureScene } from '../transformer-world/scenes/ArchitectureScene';
import './tree.css';

export default function Explorer() {
  const { search } = useLocation();
  const { invalid, scene, entry } = resolve(search);
  useRestore();
  return (
    <div className="journey" tabIndex={-1}>
      {invalid ? (
        <div className="reading">
          This branch could not be found. <Link to="/explorer">Return to tree →</Link>
        </div>
      ) : scene === 'decoder' || scene === 'transformer' ? (
        <ArchitectureScene />
      ) : scene ? (
        <TransformerWorldPage sceneId={scene} />
      ) : entry ? (
        <Story entry={entry} key={entry.id} />
      ) : (
        <Tree />
      )}
    </div>
  );
}
