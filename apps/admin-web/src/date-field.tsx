import { useRef, useState } from 'react';
import { Input, Popover } from 'antd';
import {
  beijingDay,
  currentSecond,
  localTime,
  monthDays,
  parseDateText,
  shiftMonth,
} from './operation-dates';
import './date-field.css';

type Props = {
  id: string;
  label: string;
  disabled: boolean;
  value: string;
  change: (text: string) => void;
  withTime?: boolean;
  min?: string;
  max?: string;
};

function Calendar({
  value,
  withTime,
  min,
  max,
  change,
  close,
}: Pick<Props, 'value' | 'withTime' | 'min' | 'max' | 'change'> & { close: () => void }) {
  const today = withTime ? localTime(currentSecond()).slice(0, 10) : beijingDay(Date.now());
  const initial = parseDateText(value, withTime);
  const lower = parseDateText(min ?? '') ?? '1970-01-01';
  const upper = parseDateText(max ?? '') ?? '9999-12-31';
  const first = initial?.slice(0, 10) ?? today;
  const [date, setDate] = useState(first < lower ? lower : first > upper ? upper : first);
  const [month, setMonth] = useState(date.slice(0, 7));
  const [clock, setClock] = useState((initial?.slice(11) || '00:00:00').split(':'));
  const allowed = (day: string) => day >= lower && day <= upper;
  const months = Array.from({ length: 25 }, (_, i) => shiftMonth(month, i - 12)).filter(
    (m) => m >= lower.slice(0, 7) && m <= upper.slice(0, 7),
  );
  const choose = (day: string) => {
    setDate(day);
    setMonth(day.slice(0, 7));
    if (!withTime) change(day);
  };
  const full = date + ' ' + clock.join(':');
  return (
    <section
      className="date-calendar"
      aria-label="选择日期"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          close();
        }
      }}
    >
      <header>
        <button
          type="button"
          aria-label="上个月"
          disabled={month <= lower.slice(0, 7)}
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          ‹
        </button>
        <select aria-label="跳转年月" value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m} value={m}>
              {m.slice(0, 4)} 年 {Number(m.slice(5))} 月
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label="下个月"
          disabled={month >= upper.slice(0, 7)}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          ›
        </button>
      </header>
      <div className="date-grid">
        {Array.from('一二三四五六日').map((day) => (
          <span key={day}>{day}</span>
        ))}
        {monthDays(month).map((day) => (
          <button
            key={day}
            type="button"
            aria-label={day}
            aria-pressed={date === day}
            aria-current={day === today ? 'date' : undefined}
            className={day.startsWith(month) ? undefined : 'adjacent'}
            disabled={!allowed(day)}
            onClick={() => choose(day)}
          >
            {Number(day.slice(-2))}
          </button>
        ))}
      </div>
      {withTime && (
        <div className="date-clock">
          <span>{date}</span>
          {['时', '分', '秒'].map((name, index) => (
            <select
              key={name}
              aria-label={name}
              value={clock[index]}
              onChange={(e) => setClock(clock.map((v, i) => (i === index ? e.target.value : v)))}
            >
              {Array.from({ length: index === 0 ? 24 : 60 }, (_, n) =>
                String(n).padStart(2, '0'),
              ).map((v) => (
                <option key={v} value={v}>
                  {v}
                  {name}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}
      <footer>
        <button type="button" onClick={() => change('')}>
          清空
        </button>
        <button
          type="button"
          disabled={!allowed(today)}
          onClick={() => (withTime ? change(localTime(currentSecond())) : choose(today))}
        >
          {withTime ? '此刻' : '今天'}
        </button>
        {withTime && (
          <button
            type="button"
            className="accept-date"
            disabled={!parseDateText(full, true) || !allowed(date)}
            onClick={() => change(full)}
          >
            确定时间
          </button>
        )}
      </footer>
    </section>
  );
}

export function DateField({ id, label, value, disabled, withTime, min, max, change }: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const keyboard = useRef(false);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  const [input, setInput] = useState<{ text: string; output: string }>();
  const text = input?.output === value ? input.text : value;
  const parsed = parseDateText(text, withTime);
  const invalid = !!text && !parsed;
  function pick(day: string) {
    close();
    setInput(undefined);
    change(day);
  }
  return (
    <div className="date-control">
      <label htmlFor={id}>{label}</label>
      <div className="date-line">
        <Input
          id={id}
          aria-label={label}
          value={text}
          autoComplete="off"
          placeholder={withTime ? '年-月-日 时:分:秒' : '年-月-日'}
          disabled={disabled}
          allowClear
          status={invalid ? 'error' : undefined}
          aria-invalid={invalid}
          aria-describedby={invalid ? id + '-error' : undefined}
          onBlur={() => {
            if (!invalid) setInput(undefined);
          }}
          onKeyDown={(e) => {
            if (e.altKey && e.key === 'ArrowDown') {
              e.preventDefault();
              keyboard.current = true;
              setOpen(true);
            } else if (e.key === 'Enter' && parsed) {
              setInput(undefined);
              if (withTime) e.preventDefault();
            } else if (e.key === 'Escape' && open) {
              e.stopPropagation();
              close();
            }
          }}
          onChange={(e) => {
            const raw = e.target.value;
            const output = parseDateText(raw, withTime) ?? raw;
            setInput({ text: raw, output });
            change(output);
          }}
        />
        <Popover
          open={open && !disabled}
          onOpenChange={setOpen}
          trigger="click"
          placement="bottom"
          arrow={false}
          classNames={{ root: 'date-popup' }}
          afterOpenChange={(visible) => {
            if (visible && keyboard.current) {
              const panel = document.getElementById(id + '-calendar');
              const chosen = panel?.querySelector<HTMLButtonElement>(
                '.date-grid button[aria-pressed="true"]:enabled, .date-grid button[aria-current="date"]:enabled',
              );
              (
                chosen ?? panel?.querySelector<HTMLButtonElement>('.date-grid button:enabled')
              )?.focus({ preventScroll: true });
              keyboard.current = false;
            }
          }}
          destroyOnHidden
          content={
            <div id={id + '-calendar'}>
              <Calendar
                value={text}
                withTime={withTime}
                min={min}
                max={max}
                change={pick}
                close={close}
              />
            </div>
          }
        >
          <button
            type="button"
            className="date-open"
            ref={trigger}
            aria-controls={open ? id + '-calendar' : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') keyboard.current = true;
            }}
            disabled={disabled}
            aria-label={'选择' + label}
            aria-expanded={open}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            >
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M3 10h18M8 3v4m8-4v4M8 15h2m4 0h2" />
            </svg>
          </button>
        </Popover>
      </div>
      {invalid && (
        <small className="date-error" id={id + '-error'}>
          {withTime ? '请输入有效日期时间，如 2026-12-24 18:30' : '请输入有效日期，如 2026-12-24'}
        </small>
      )}
    </div>
  );
}

type Preset = [string, () => number | undefined];
export function TimeField({
  value,
  change,
  presets = [],
  ...props
}: Omit<Props, 'change' | 'value'> & {
  value?: number;
  change: (time: number | undefined) => void;
  presets?: Preset[];
}) {
  const [unparsed, setUnparsed] = useState('');
  const text = Number.isNaN(value) ? unparsed : localTime(value);
  return (
    <div>
      <DateField
        {...props}
        withTime
        value={text}
        change={(raw) => {
          const valid = parseDateText(raw, true);
          setUnparsed(valid ? '' : raw);
          change(raw ? (valid ? new Date(valid.replace(' ', 'T')).getTime() : NaN) : undefined);
        }}
      />
      {!props.disabled && (
        <div className="date-presets">
          {presets.map(([label, getTime]) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                setUnparsed('');
                change(getTime());
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
