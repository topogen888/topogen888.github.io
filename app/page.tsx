import { ArrowDown, CodeXml, FileText, PlayCircle } from 'lucide-react';
import Script from 'next/script';
import ResultsGallery from './results-gallery';
import MoreResultsToggle from './more-results-toggle';

const navItems = [
  ['Overview', '#overview'],
  ['Abstract', '#abstract'],
  ['Method', '#method'],
  ['Results', '#results'],
  ['Comparison', '#comparison'],
  ['More Results', '#more-results'],
];

const challenges = [
  {
    title: 'Non-chain Temporal Modeling',
    text: 'Interleaved sequential and collaborative skills require explicit temporal structure instead of a simple chain-like order.',
  },
  {
    title: 'Multi-solution Data Generation',
    text: 'New asset layouts demand adaptive arm assignments, execution orders, and collision-avoidance strategies.',
  },
  {
    title: 'Long-horizon Policy Learning',
    text: 'Multiple valid solutions and long skill sequences make the mapping from visual observations to robot actions ambiguous.',
  },
];

const contributions = [
  {
    index: 'A',
    title: 'Topology Graph Modeling',
    text: 'Extracts contact-rich skills and encodes their sequential and collaborative relations as structured temporal guidance.',
  },
  {
    index: 'B',
    title: 'Multi-Solution Generation',
    text: 'Combines cross-arm skill transposition with proactive spatiotemporal avoidance to adapt demonstrations to new layouts.',
  },
  {
    index: 'C',
    title: 'Skill-Guided Policy Training',
    text: 'Injects predicted Skill-Code into visual features before an ACT-based action head for more decisive long-horizon learning.',
  },
];

export default function Home() {
  return (
    <main>
      <Script src="diagram-motion.js?v=20261222-wipe" />
      <nav className="topbar" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="TopoGen home">
          TopoGen
        </a>
        <div className="nav-links">
          {navItems.map(([label, href]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </div>
      </nav>

      <header id="top" className="hero page-shell">
        <div className="eyebrow">Bimanual Robot Learning</div>
        <h1>
          <strong>TopoGen</strong>: <strong>Topo</strong>logy-Guided Skill Recomposition for Robotic
          <br className="title-break" /> Demonstration <strong>Gen</strong>eration
        </h1>
        <p className="authors">Anonymous Authors</p>
        <p className="affiliation">Project page · Under review</p>
        <div className="hero-actions" aria-label="Project resources">
          <span className="resource is-disabled"><FileText size={18} /> Paper <small>soon</small></span>
          <span className="resource is-disabled"><CodeXml size={18} /> Code <small>soon</small></span>
          <a className="resource" href="#results"><PlayCircle size={18} /> Videos</a>
        </div>
        <img className="hero-logo" src="images/topogen-logo.png" width={1774} height={887} alt="TopoGen logo with two robotic arms" />
        <a className="scroll-cue" href="#overview" aria-label="Scroll to overview"><ArrowDown /></a>
      </header>

      <section id="overview" className="section section-overview">
        <div className="page-shell">
          <div className="section-heading"><span>01</span><h2>Overview</h2></div>
          <div className="feature-figure">
            <div className="diagram-motion">
              <img src="images/overview-panels.webp" width="3080" height="1192" alt="TopoGen turns a single human demonstration into varied robot demonstrations for policy training and cross-domain deployment." />
            </div>
          </div>
          <p className="lead">
            TopoGen synthesizes diverse bimanual robotic demonstrations from only one human
            demonstration. A topology graph captures sequential and collaborative skill relations,
            then adapts arm assignment, execution order, and collision avoidance to new asset layouts.
          </p>
          <div className="subsection-title"><span>Challenge</span><h3>Why bimanual data generation is difficult</h3></div>
          <div className="challenge-grid">
            {challenges.map((item, index) => (
              <article key={item.title}>
                <span className="challenge-index">0{index + 1}</span>
                <h3>{item.title}</h3>
                <div className="short-rule" />
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="highlights">
            <article><strong>Robot-free</strong><span>No physical robot collection</span></article>
            <article><strong>Simulator-free</strong><span>No handcrafted simulation setup</span></article>
            <article><strong>Teleoperation-free</strong><span>One human demonstration is enough</span></article>
          </div>
        </div>
      </section>

      <section id="abstract" className="section page-shell">
        <div className="section-heading"><span>02</span><h2>Abstract</h2></div>
        <p className="body-copy">
          Imitation learning (IL) has become a promising paradigm for enabling robots to autonomously accomplish manipulation tasks. However, IL typically requires large-scale robotic data for policy training, making efficient data generation critical for improving policy performance. While existing data generation methods have achieved notable progress in robotic manipulation, extending them to bimanual systems remains challenging. Specifically, bimanual manipulation poses three key challenges, including non-chain temporal modeling, multi-solution strategy adaptation, and long-horizon policy learning, making it difficult to generate high-quality and scalable bimanual data under large-scale asset rearrangements. In this paper, we propose TopoGen, a framework for generating bimanual robotic data from a single human demonstration via topology graph modeling. First, TopoGen extracts contact-rich skills and constructs a topology graph to explicitly represent their sequential and collaborative logic. Second, guided by the topology graph, TopoGen leverages editable Gaussian scenes, together with the Cross-Arm Skill Transposition Module and the Proactive Spatiotemporal Avoidance Engine, to dynamically adapt skill execution strategies under diverse asset arrangements, thereby generating high-quality multi-solution bimanual data. Third, to better learn from the generated multi-solution data, TopoGen proposes a Visual-Skill-Action policy that incorporates Skill-Code to modulate visual features and improve bimanual policy learning. Extensive experiments demonstrate that TopoGen enables efficient data generation, high-quality policy learning, and robust cross-domain deployment in both simulation and real-world environments.
        </p>
      </section>

      <section id="method" className="section section-tinted">
        <div className="page-shell">
          <div className="section-heading"><span>03</span><h2>Method</h2></div>
          <p className="section-intro">From temporal structure to multi-solution data and skill-guided policy learning.</p>
          <div className="method-figure">
            <div className="diagram-motion method-steps" role="img" aria-label="Topology modeling extracts skills and builds a dependency graph. Scheduling, avoidance, sorting and augmentation generate training data. The VSA policy is evaluated in simulation and in the real world.">
              <img src="images/method/perception.webp" width="1102" height="1151" alt="" />
              <img src="images/method/skill-extraction.webp" width="1035" height="453" alt="" />
              <img src="images/method/topology.webp" width="1036" height="383" alt="" />
              <img src="images/method/scheduler.webp" width="1274" height="1151" alt="" />
              <img src="images/method/avoidance.webp" width="1168" height="390" alt="" />
              <img src="images/method/sorting.webp" width="687" height="362" alt="" />
              <img src="images/method/augmentation.webp" width="509" height="334" alt="" />
              <img src="images/method/inputs.webp" width="664" height="1151" alt="" />
              <img src="images/method/policy.webp" width="572" height="137" alt="" />
              <img src="images/method/simulation.webp" width="576" height="366" alt="" />
              <img src="images/method/real-world.webp" width="575" height="330" alt="" />
            </div>
          </div>
          <div className="contribution-grid">
            {contributions.map((item) => (
              <article key={item.index}>
                <span>{item.index}</span>
                <div><h3>{item.title}</h3><p>{item.text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="results" className="section page-shell result-preview">
        <div className="section-heading"><span>04</span><h2>Results</h2></div>
        <p className="section-intro">Temporal modeling, data generation, augmentation, and cross-domain inference results.</p>
        <ResultsGallery />
      </section>

      <section id="comparison" className="section section-tinted">
        <div className="page-shell">
          <div className="section-heading"><span>05</span><h2>Comparison</h2></div>
          <p className="section-intro">TopoGen unifies scalable data generation, appearance augmentation, and multi-solution policy learning.</p>
          <img className="comparison-table" src="images/comparison-table.png?v=20261207" alt="Comparison of robotic data generation approaches" />
          <div className="result-grid" aria-label="TopoGen capabilities">
            {['Robot scalability', 'Solution scalability', 'Pose augmentation', 'Appearance augmentation'].map((title, index) => (
              <article key={title} className={`result-card tone-${index + 1}`}>
                <span>0{index + 1}</span><h3>{title}</h3><p>Integrated in one data-generation framework.</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="more-results" className="section">
        <div className="page-shell">
          <div className="section-heading more-results-heading">
            <span>06</span><h2>More Results</h2>
            <MoreResultsToggle />
          </div>
          <div id="more-results-grid" className="more-results-grid">
            <article className="media-card">
              <h3>Block1</h3>
              <div className="video-frame"><video src="media/more-results/bi_block2.mp4?v=20261207-opt" poster="media/more-results/bi_block2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Block1" /></div>
            </article>
            <article className="media-card">
              <h3>Block2</h3>
              <div className="video-frame"><video src="media/more-results/bi_block3.mp4?v=20261207-opt" poster="media/more-results/bi_block3.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Block2" /></div>
            </article>
            <article className="media-card">
              <h3>Build1</h3>
              <div className="video-frame"><video src="media/more-results/bi_build.mp4?v=20261207-opt" poster="media/more-results/bi_build.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Build1" /></div>
            </article>
            <article className="media-card">
              <h3>Build2</h3>
              <div className="video-frame"><video src="media/more-results/bi_build2.mp4?v=20261207-opt" poster="media/more-results/bi_build2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Build2" /></div>
            </article>
            <article className="media-card">
              <h3>Debuild1</h3>
              <div className="video-frame"><video src="media/more-results/bi_debuild.mp4?v=20261207-opt" poster="media/more-results/bi_debuild.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Debuild1" /></div>
            </article>
            <article className="media-card">
              <h3>Debuild2</h3>
              <div className="video-frame"><video src="media/more-results/bi_debuild2.mp4?v=20261207-opt" poster="media/more-results/bi_debuild2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Debuild2" /></div>
            </article>
            <article className="media-card">
              <h3>Debuild3</h3>
              <div className="video-frame"><video src="media/more-results/bi_debuild3.mp4?v=20261207-opt" poster="media/more-results/bi_debuild3.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Debuild3" /></div>
            </article>
            <article className="media-card">
              <h3>Knock1</h3>
              <div className="video-frame"><video src="media/more-results/bi_knock.mp4?v=20261207-opt" poster="media/more-results/bi_knock.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Knock1" /></div>
            </article>
            <article className="media-card">
              <h3>Knock2</h3>
              <div className="video-frame"><video src="media/more-results/bi_knock2.mp4?v=20261207-opt" poster="media/more-results/bi_knock2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Knock2" /></div>
            </article>
            <article className="media-card">
              <h3>Knock3</h3>
              <div className="video-frame"><video src="media/more-results/bi_knock3.mp4?v=20261207-opt" poster="media/more-results/bi_knock3.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Knock3" /></div>
            </article>
            <article className="media-card">
              <h3>Knock4</h3>
              <div className="video-frame"><video src="media/more-results/bi_knock4.mp4?v=20261207-opt" poster="media/more-results/bi_knock4.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Knock4" /></div>
            </article>
            <article className="media-card">
              <h3>Knock5</h3>
              <div className="video-frame"><video src="media/more-results/bi_knock5.mp4?v=20261207-opt" poster="media/more-results/bi_knock5.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Knock5" /></div>
            </article>
            <article className="media-card">
              <h3>Pour1</h3>
              <div className="video-frame"><video src="media/more-results/bi_pour.mp4?v=20261207-opt" poster="media/more-results/bi_pour.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Pour1" /></div>
            </article>
            <article className="media-card">
              <h3>Pour2</h3>
              <div className="video-frame"><video src="media/more-results/bi_pour2.mp4?v=20261207-opt" poster="media/more-results/bi_pour2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Pour2" /></div>
            </article>
            <article className="media-card">
              <h3>Rebuild1</h3>
              <div className="video-frame"><video src="media/more-results/bi_rebuild.mp4?v=20261207-opt" poster="media/more-results/bi_rebuild.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Rebuild1" /></div>
            </article>
            <article className="media-card">
              <h3>Rebuild2</h3>
              <div className="video-frame"><video src="media/more-results/bi_rebuild2.mp4?v=20261207-opt" poster="media/more-results/bi_rebuild2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Rebuild2" /></div>
            </article>
            <article className="media-card">
              <h3>Stir1</h3>
              <div className="video-frame"><video src="media/more-results/bi_stir.mp4?v=20261207-opt" poster="media/more-results/bi_stir.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Stir1" /></div>
            </article>
            <article className="media-card">
              <h3>Stir2</h3>
              <div className="video-frame"><video src="media/more-results/bi_stir2.mp4?v=20261207-opt" poster="media/more-results/bi_stir2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Stir2" /></div>
            </article>
            <article className="media-card">
              <h3>Stir3</h3>
              <div className="video-frame"><video src="media/more-results/bi_stir3.mp4?v=20261207-opt" poster="media/more-results/bi_stir3.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Stir3" /></div>
            </article>
            <article className="media-card">
              <h3>Sweep1</h3>
              <div className="video-frame"><video src="media/more-results/bi_sweep2.mp4?v=20261207-opt" poster="media/more-results/bi_sweep2.jpg?v=20261207-opt" controls muted loop playsInline preload="none" aria-label="Sweep1" /></div>
            </article>
          </div>
        </div>
      </section>

      <footer>
        <p>Website structure inspired by the <a href="https://github.com/nerfies/nerfies.github.io">Nerfies</a> project page.</p>
        <p>© 2026 TopoGen · Anonymous project page</p>
      </footer>
    </main>
  );
}
