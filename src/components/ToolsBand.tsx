import { tools } from '../data/site';
import './ToolsBand.css';

export default function ToolsBand() {
  return (
    <section className="tools" aria-labelledby="tools-label">
      <div className="container tools-inner">
        <p className="tools-label" id="tools-label">
          Tools we work with
        </p>
        <div className="tools-marquee">
          {[0, 1].map((copy) => (
            <ul key={copy} className="tools-track" aria-hidden={copy === 1 ? true : undefined}>
              {tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
