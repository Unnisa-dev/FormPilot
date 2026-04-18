import { cx } from './cx.js';

export default function Card({ className, children, ...props }) {
  return (
    <section
      className={cx('rounded-xl border border-slate-200 bg-white shadow-sm', className)}
      {...props}
    >
      {children}
    </section>
  );
}
