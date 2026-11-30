import { Check, ChevronDown, Pill, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import useImport from '@/hooks/use-import';
import type { Medication } from '@/types/medication';

interface SearchableMedicationSelectProps {
    medications: Medication[];
    selectedMedicationId?: number | null;
    onSelect: (medicationIdStr: string) => void;
}

export default function SearchableMedicationSelect({
    medications,
    selectedMedicationId,
    onSelect,
}: SearchableMedicationSelectProps) {
    const { tVisits, isRtl } = useImport();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedMedication = useMemo(
        () => medications.find((m) => m.id === selectedMedicationId) ?? null,
        [medications, selectedMedicationId],
    );

    const filteredMedications = useMemo(() => {
        const q = query.trim().toLowerCase();

        if (!q) {
            return medications;
        }

        return medications.filter((m) => {
            const name = (m.name || '').toLowerCase();
            const generic = (m.generic_name || '').toLowerCase();
            const form = (m.form || '').toLowerCase();
            const strength = (m.strength || '').toLowerCase();

            return (
                name.includes(q) ||
                generic.includes(q) ||
                form.includes(q) ||
                strength.includes(q)
            );
        });
    }, [medications, query]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = setTimeout(() => {
            searchInputRef.current?.focus();
        }, 10);

        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            clearTimeout(timer);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const handleChoose = (val: string) => {
        onSelect(val);
        setOpen(false);
        setQuery('');
    };

    const selectedLabel = selectedMedication
        ? `${selectedMedication.name}${
              selectedMedication.strength
                  ? ` (${selectedMedication.strength}${selectedMedication.unit || ''})`
                  : ''
          }`
        : `-- ${tVisits('custom_name')} --`;

    return (
        <div ref={containerRef} className="relative w-full">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="flex h-9 w-full items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 py-1.5 text-xs shadow-xs transition-colors hover:bg-accent/40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                aria-expanded={open}
            >
                <span className="truncate text-start font-medium text-foreground">
                    {selectedLabel}
                </span>
                <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>

            {open && (
                <div className="absolute z-50 mt-1.5 w-full min-w-[240px] rounded-xl border border-gray-200 dark:border-gray-800 bg-popover text-popover-foreground shadow-lg overflow-hidden">
                    {/* Search Input */}
                    <div className="p-2 border-b border-gray-100 dark:border-gray-800">
                        <div className="relative">
                            <Search
                                className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-2.5' : 'left-2.5'} h-3.5 w-3.5 text-muted-foreground pointer-events-none`}
                            />
                            <Input
                                ref={searchInputRef}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={tVisits(
                                    'select_medication',
                                    'Search medication...',
                                )}
                                className={`h-8 text-xs rounded-lg ${isRtl ? 'pr-8 pl-7' : 'pl-8 pr-7'}`}
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-2' : 'right-2'} text-muted-foreground hover:text-foreground`}
                                    aria-label="Clear medication search"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Options */}
                    <div className="max-h-56 overflow-y-auto p-1 space-y-0.5">
                        <button
                            type="button"
                            onClick={() => handleChoose('custom')}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-start transition-colors hover:bg-accent cursor-pointer ${
                                !selectedMedicationId
                                    ? 'bg-accent/70 font-semibold'
                                    : ''
                            }`}
                        >
                            <span className="truncate">
                                -- {tVisits('custom_name')} --
                            </span>
                            {!selectedMedicationId && (
                                <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                            )}
                        </button>

                        {filteredMedications.length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted-foreground">
                                {tVisits('no_medications_added')}
                            </p>
                        ) : (
                            filteredMedications.map((med) => {
                                const isSelected =
                                    med.id === selectedMedicationId;

                                return (
                                    <button
                                        key={med.id}
                                        type="button"
                                        onClick={() =>
                                            handleChoose(String(med.id))
                                        }
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-start transition-colors hover:bg-accent cursor-pointer ${
                                            isSelected
                                                ? 'bg-primary/10 text-primary font-semibold'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <Pill className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {med.name}{' '}
                                                    {med.strength
                                                        ? `(${med.strength}${med.unit || ''})`
                                                        : ''}
                                                </p>
                                                {(med.generic_name ||
                                                    med.form) && (
                                                    <p className="truncate text-[10px] text-muted-foreground">
                                                        {[
                                                            med.generic_name,
                                                            med.form,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {isSelected && (
                                            <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
