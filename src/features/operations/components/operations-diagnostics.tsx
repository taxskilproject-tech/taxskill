import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { HealthIssueLink } from "@/features/operations/components/health-issue-link";
import type { OperationsDiagnosticsProps } from "@/features/operations/types/health-evaluation.types";
import { describeHealthIssue } from "@/features/operations/utils/describe-health-issue";

export function OperationsDiagnostics({
  evaluation,
}: OperationsDiagnosticsProps) {
  return (
    <div className="space-y-3">
      {evaluation.mode === "generation_only" && (
        <FeedbackMessage>
          Se exige generación documental, limpieza y respaldo vigente. Los
          avisos automáticos y el resumen de WhatsApp deben permanecer pausados.
          Cambiar la evaluación no modifica la programación.
        </FeedbackMessage>
      )}
      {evaluation.mode === "prepublication" && (
        <FeedbackMessage>
          Evaluación de prepublicación: no exige generación ni WhatsApp activos.
          Este modo no acredita operación productiva ni cambia la programación.
        </FeedbackMessage>
      )}
      {evaluation.issues.length > 0 ? (
        <FeedbackMessage kind="error">
          <p className="font-medium">La operación requiere atención</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {evaluation.issues.map((issue) => (
              <li key={`${issue.code}:${issue.job ?? "system"}`}>
                {describeHealthIssue(issue)} <HealthIssueLink issue={issue} />
              </li>
            ))}
          </ul>
        </FeedbackMessage>
      ) : (
        <FeedbackMessage kind="success">
          {evaluation.status === "paused"
            ? "Prepublicación declarada: controles evaluados sin incidencias. Automatización productiva pendiente."
            : "Sin incidencias en los procesos evaluados. La preparación de entregables se revisa por separado."}
        </FeedbackMessage>
      )}
    </div>
  );
}
