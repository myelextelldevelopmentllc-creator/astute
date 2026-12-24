import { useEffect, useRef, useState } from "react";
import { RotateCcw, Layers, Pause, Play } from "lucide-react";

export default function Massing() {
  const host = useRef<HTMLDivElement>(null);
  const control = useRef({ angle: 0, spread: false, paused: false });
  const [ready, setReady] = useState(false);
  const [paused, pause] = useState(false);
  const [spread, expand] = useState(false);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const el = host.current!;
    const state = control.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    let dead = false,
      dispose = () => {};
    import("three")
      .then((T) => {
        if (dead) return;
        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        const scene = new T.Scene(),
          camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
        camera.position.set(8, 5.4, 12);
        camera.lookAt(0, 0, 0);
        const model = new T.Group();
        scene.add(model, new T.HemisphereLight(0xfff7ec, 0x90676b, 1.6));
        const sun = new T.DirectionalLight(0xffecd7, 2.3);
        sun.position.set(-4, 9, 5);
        scene.add(sun);
        const cube = new T.BoxGeometry();
        const mats = [
          "#e8d7be",
          "#563342",
          "#a6bcb4",
          "#faf3e7",
          "#79514d",
        ].map(
          (color) => new T.MeshStandardMaterial({ color, roughness: 0.74 }),
        );
        const floors: InstanceType<typeof T.Group>[] = [];
        // Batch repeated window mullions within each floor.
        function floor(
          x: number,
          y: number,
          z: number,
          w: number,
          d: number,
          height: number,
          base = false,
        ) {
          const g = new T.Group();
          model.add(g);
          g.position.set(x, y, z);
          g.userData.level = y;
          floors.push(g);
          function box(
            m: number,
            a: number,
            b: number,
            c: number,
            dx = 0,
            dy = 0,
            dz = 0,
          ) {
            const o = new T.Mesh(cube, mats[m]);
            o.scale.set(a, b, c);
            o.position.set(dx, dy, dz);
            g.add(o);
          }
          if (base) {
            box(0, w, height, d);
            return;
          }
          box(1, w - 0.18, height, d - 0.18);
          box(3, w, 0.055, d, 0, height / 2);
          box(2, w - 0.07, 0.024, d - 0.07, 0, height / 2 - 0.048);
          const n = Math.round(w * 4),
            k = Math.round(d * 4);
          const ribs = new T.InstancedMesh(cube, mats[0], 2 * (n + k + 2));
          let i = 0;
          for (const sign of [-1, 1]) {
            for (let j = 0; j <= n; j++)
              ribs.setMatrixAt(
                i++,
                new T.Matrix4()
                  .makeScale(0.035, height, 0.095)
                  .setPosition(
                    (w - 0.21) * (j / n - 0.5),
                    0,
                    sign * (d / 2 - 0.09),
                  ),
              );
            for (let j = 0; j <= k; j++)
              ribs.setMatrixAt(
                i++,
                new T.Matrix4()
                  .makeScale(0.095, height, 0.035)
                  .setPosition(
                    sign * (w / 2 - 0.09),
                    0,
                    (d - 0.21) * (j / k - 0.5),
                  ),
              );
          }
          g.add(ribs);
        }
        floor(0, -2.65, 0, 5.6, 4.6, 0.16, true);
        for (let i = 0; i < 3; i++)
          floor(0, -2.4 + i * 0.34, 0, 4.9, 3.85, 0.34);
        for (let i = 0; i < 14; i++) {
          const step = Math.floor(i / 5);
          floor(
            -0.85 - step * 0.12,
            -1.38 + i * 0.34,
            -0.55,
            2.52 - step * 0.24,
            2.32 - step * 0.21,
            0.34,
          );
        }
        for (let i = 0; i < 7; i++)
          floor(1.33, -1.38 + i * 0.34, 0.67, 1.61, 2.11, 0.34);
        const canvas = renderer.domElement;
        el.append(canvas);
        let raf = 0,
          visible = true,
          last = 0,
          time = 0,
          gap = 0;
        const frame = (now: number) => {
          raf = 0;
          if (!visible || dead || document.hidden) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const auto = !motion.matches && !state.paused;
          if (auto) time += dt;
          const target =
            state.angle + (auto ? Math.sin(time * 0.32) * 0.29 : 0);
          const ease = motion.matches ? 1 : 1 - Math.exp(-dt * 7);
          model.rotation.y += (target - model.rotation.y) * ease;
          gap += (Number(state.spread) - gap) * ease;
          floors.forEach(
            (g) => (g.position.y = g.userData.level * (1 + 0.21 * gap)),
          );
          renderer.render(scene, camera);
          if (
            auto ||
            Math.abs(target - model.rotation.y) > 0.001 ||
            Math.abs(Number(state.spread) - gap) > 0.001
          )
            wake();
        };
        function wake() {
          if (!raf && !dead) raf = requestAnimationFrame(frame);
        }
        const resize = new ResizeObserver(() => {
          const aspect = el.clientWidth / Math.max(1, el.clientHeight);
          const size = Math.max(4.95, 4.6 / aspect);
          Object.assign(camera, {
            left: -size * aspect,
            right: size * aspect,
            top: size,
            bottom: -size,
          });
          camera.updateProjectionMatrix();
          renderer.setSize(el.clientWidth, el.clientHeight);
          wake();
        });
        const view = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          wake();
        });
        view.observe(el);
        resize.observe(el);
        document.addEventListener("visibilitychange", wake);
        motion.addEventListener("change", wake);
        el.addEventListener("render", wake);
        dispose = () => {
          cancelAnimationFrame(raf);
          view.disconnect();
          resize.disconnect();
          document.removeEventListener("visibilitychange", wake);
          motion.removeEventListener("change", wake);
          el.removeEventListener("render", wake);
          model.traverse((o) => {
            if (o instanceof T.InstancedMesh) o.dispose();
          });
          cube.dispose();
          mats.forEach((m) => m.dispose());
          renderer.dispose();
          canvas.remove();
        };
        setReady(true);
      })
      .catch(() => setReady(false));
    return () => {
      dead = true;
      motion.removeEventListener("change", sync);
      dispose();
    };
  }, []);
  const redraw = () => host.current?.dispatchEvent(new Event("render"));
  return (
    <figure className="maquette">
      <div ref={host} aria-hidden="true" className="stage" />
      <figcaption>Concept model · Multifamily</figcaption>
      {ready && (
        <div className="tools">
          <button
            title="Rotate model"
            aria-label="Rotate model"
            onClick={() => {
              control.current.angle += Math.PI / 2;
              redraw();
            }}
          >
            <RotateCcw size={17} />
          </button>
          <button
            aria-pressed={spread}
            onClick={() => {
              control.current.spread = !spread;
              expand(!spread);
              redraw();
            }}
          >
            <Layers size={17} />
            {spread ? "Stack" : "Separate"} floors
          </button>
          {!reduce && (
            <button
              aria-label={paused ? "Play rotation" : "Pause rotation"}
              onClick={() => {
                control.current.paused = !paused;
                pause(!paused);
                redraw();
              }}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
      )}
    </figure>
  );
}
