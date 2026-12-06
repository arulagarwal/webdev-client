import ModuleEditor from "./ModuleEditor";

export default function ModulesControls({
  moduleName,
  setModuleName,
  addModule,
  canEdit,
}: {
  moduleName: string;
  setModuleName: (name: string) => void;
  addModule: () => void;
  canEdit: boolean;
}) {
  return (
    <div id="wd-modules-controls" className="mb-3 flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
      >
        Collapse All
      </button>
      <button
        type="button"
        className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
      >
        View Progress
      </button>
      {canEdit && (
        <>
          <select
            defaultValue="publish-all"
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="publish-all">Publish All</option>
            <option value="unpublish-all">Unpublish All</option>
          </select>
          <ModuleEditor
            moduleName={moduleName}
            setModuleName={setModuleName}
            addModule={addModule}
          />
        </>
      )}
    </div>
  );
}
