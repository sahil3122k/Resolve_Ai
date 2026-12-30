
import { useState, useRef, useEffect } from "react";

import {
    ShieldCheck,
    ShieldX,
    AlertTriangle,
    RefreshCw,
    X
} from "lucide-react";

import RiskBadge from "./RiskBadge";


export default function RecoveryApprovalDialog({

    action,
    decision,
    submitting,
    onConfirm,
    onClose

}) {

    const [approvedBy, setApprovedBy] =
        useState("");

    const [comment, setComment] =
        useState("");

    const dialogRef = useRef(null);

    const isApproval =
        decision === "APPROVED";


    useEffect(() => {

        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {

            if (dialog?.open) {
                dialog.close();
            }

        };

    }, []);


    const valid =
        approvedBy.trim().length > 0 &&
        comment.length <= 1000;


    function handleSubmit(event) {

        event.preventDefault();

        if (!valid || submitting) return;

        onConfirm({

            approvedBy: approvedBy.trim(),

            comment: comment.trim()

        });

    }


    return (

        <dialog

            ref={dialogRef}

            aria-labelledby="recovery-review-title"

            onCancel={event => {

                event.preventDefault();

                if (!submitting) {
                    onClose();
                }

            }}

            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto bg-[#111c30] border border-slate-700 rounded-2xl p-6 text-white shadow-2xl backdrop:bg-black/70"

        >

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                {/* Header */}

                <div className="flex items-start justify-between gap-4">

                    <div className="flex items-center gap-3">

                        {isApproval

                            ? <ShieldCheck
                                size={27}
                                className="text-emerald-400"
                            />

                            : <ShieldX
                                size={27}
                                className="text-red-400"
                            />

                        }

                        <h2
                            id="recovery-review-title"
                            className="text-lg font-semibold"
                        >

                            {isApproval

                                ? "Approve Recovery Action"

                                : "Reject Recovery Action"}

                        </h2>

                    </div>

                    <button

                        type="button"

                        aria-label="Close dialog"

                        disabled={submitting}

                        onClick={onClose}

                        className="text-slate-400 hover:text-white disabled:opacity-50"

                    >

                        <X size={21} />

                    </button>

                </div>


                {/* Action information */}

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <p className="text-sm font-medium">

                            {action.actionType?.replaceAll("_", " ")}

                        </p>

                        <RiskBadge risk={action.riskLevel} />

                    </div>

                    <p className="text-sm text-slate-400">

                        Target: {action.targetService}

                    </p>

                    <p className="text-xs text-slate-400 leading-relaxed">

                        {action.rationale}

                    </p>

                    <p className="text-xs text-slate-500 break-all">

                        Action ID: {action._id}

                    </p>

                </div>


                {/* Safety warning */}

                <div className="flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4">

                    <AlertTriangle
                        size={20}
                        className="text-yellow-400 shrink-0"
                    />

                    <p className="text-xs text-yellow-300 leading-relaxed">

                        {isApproval

                            ? "Approval authorizes simulated execution only. Review the predicted metrics and risk before proceeding."

                            : "Rejecting this action prevents its execution. A new recommendation will be required if recovery is still necessary."}

                    </p>

                </div>


                {/* Reviewer identity */}

                <div>

                    <label

                        htmlFor="recovery-reviewer"

                        className="block text-sm text-slate-300 mb-2"

                    >

                        Reviewer Identity *

                    </label>

                    <input

                        id="recovery-reviewer"

                        type="text"

                        required

                        autoFocus

                        maxLength={100}

                        disabled={submitting}

                        value={approvedBy}

                        onChange={event =>
                            setApprovedBy(event.target.value)
                        }

                        placeholder="Enter your name"

                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"

                    />

                </div>


                {/* Comment */}

                <div>

                    <label

                        htmlFor="recovery-comment"

                        className="block text-sm text-slate-300 mb-2"

                    >

                        Review Comment

                    </label>

                    <textarea

                        id="recovery-comment"

                        rows={4}

                        maxLength={1000}

                        disabled={submitting}

                        value={comment}

                        onChange={event =>
                            setComment(event.target.value)
                        }

                        placeholder="Explain your decision..."

                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 resize-y"

                    />

                    <p className="text-xs text-slate-500 text-right mt-1">

                        {comment.length}/1000

                    </p>

                </div>


                {/* Confirmation buttons */}

                <div className="flex gap-3">

                    <button

                        type="button"

                        onClick={onClose}

                        disabled={submitting}

                        className="flex-1 border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"

                    >

                        Cancel

                    </button>

                    <button

                        type="submit"

                        disabled={!valid || submitting}

                        className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed ${
                            isApproval
                                ? "bg-emerald-600 hover:bg-emerald-500"
                                : "bg-red-600 hover:bg-red-500"
                        }`}

                    >

                        {submitting && (

                            <RefreshCw
                                size={16}
                                className="animate-spin"
                            />

                        )}

                        {submitting

                            ? "Submitting..."

                            : isApproval

                                ? "Confirm Approval"

                                : "Confirm Rejection"}

                    </button>

                </div>

            </form>

        </dialog>

    );

}
