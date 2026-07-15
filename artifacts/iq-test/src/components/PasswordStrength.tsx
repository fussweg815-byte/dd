import { Check, X } from 'lucide-react';

interface Rule {
  label: string;
  test: (pw: string) => boolean;
}

export const PASSWORD_RULES: Rule[] = [
  { label: 'Mindestens 6 Zeichen',          test: pw => pw.length >= 6 },
  { label: 'Mindestens ein Großbuchstabe',   test: pw => /[A-Z]/.test(pw) },
  { label: 'Mindestens eine Zahl',           test: pw => /[0-9]/.test(pw) },
  { label: 'Mindestens ein Sonderzeichen',   test: pw => /[^a-zA-Z0-9]/.test(pw) },
];

export function allRulesMet(password: string): boolean {
  return PASSWORD_RULES.every(r => r.test(password));
}

interface Props {
  password: string;
  /** Only render once the user has started typing */
  visible: boolean;
  /** Use bright (light-bg) colours instead of the dark-theme defaults */
  bright?: boolean;
}

export function PasswordStrength({ password, visible, bright = false }: Props) {
  if (!visible) return null;

  return (
    <ul className="space-y-1.5 pt-1">
      {PASSWORD_RULES.map(rule => {
        const met = rule.test(password);
        const green = bright ? 'text-green-600' : 'text-green-400';
        const red   = bright ? 'text-red-500'   : 'text-red-400';
        return (
          <li
            key={rule.label}
            className={`flex items-center gap-2 text-xs font-medium transition-colors duration-200 ${met ? green : red}`}
          >
            {met
              ? <Check className="w-3.5 h-3.5 flex-shrink-0" />
              : <X    className="w-3.5 h-3.5 flex-shrink-0" />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
