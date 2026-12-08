import { describe, it, expect } from 'vite-plus/test'
import { List } from 'immutable'
import type { UnknownMachineConfig } from 'xstate'
import type { WorkflowMeta } from '@stonecrop/schema'

import Doctype from '../../src/doctype'
import type { DoctypeField } from '@stonecrop/schema'

const doctypeWithFields = (fields: DoctypeField[]) => Doctype.fromObject({ name: 'Uom', fields, workflow: undefined })

describe('Doctype class', { tags: ['unit'] }, () => {
	const mockSchema = List([
		{
			kind: 'field',
			fieldname: 'title',
			component: 'ATextInput',
			label: 'Title',
		},
		{
			kind: 'field',
			fieldname: 'description',
			component: 'ATextboxInput',
			label: 'Description',
		},
	] as DoctypeField[])

	const mockWorkflow: UnknownMachineConfig = {
		id: 'task',
		initial: 'draft',
		states: {
			draft: { on: { load: { target: 'pending' } } },
			pending: {
				on: {
					approve: { target: 'completed' },
					reject: { target: 'draft' },
				},
			},
			completed: { type: 'final' },
		},
	}

	it('creates a Doctype instance with required properties', () => {
		const doctype = new Doctype('Task', mockSchema, mockWorkflow)

		expect(doctype.doctype).toBe('Task')
		expect(doctype.schema).toBe(mockSchema)
		expect(doctype.workflow).toBe(mockWorkflow)
		expect(doctype.component).toBeUndefined()
	})

	it('creates a Doctype instance with optional component', () => {
		const mockComponent = { name: 'TaskComponent' }
		const doctype = new Doctype('Task', mockSchema, mockWorkflow, mockComponent)

		expect(doctype.component).toBe(mockComponent)
	})

	it('generates correct slug for simple doctype names', () => {
		const doctype = new Doctype('Task', mockSchema, mockWorkflow)
		expect(doctype.slug).toBe('task')
	})

	it('generates correct slug for camelCase doctype names', () => {
		const doctype = new Doctype('taskItem', mockSchema, mockWorkflow)
		expect(doctype.slug).toBe('task-item')
	})

	it('generates correct slug for PascalCase doctype names', () => {
		const doctype = new Doctype('UserProfile', mockSchema, mockWorkflow)
		expect(doctype.slug).toBe('user-profile')
	})

	it('generates correct slug for names with spaces', () => {
		const doctype = new Doctype('TaskItem', mockSchema, mockWorkflow)
		expect(doctype.slug).toBe('task-item')
	})

	it('generates correct slug for names with underscores', () => {
		const doctype = new Doctype('task_item', mockSchema, mockWorkflow)
		expect(doctype.slug).toBe('task-item')
	})

	it('handles missing schema', () => {
		// TODO: should these fail instead during init?
		const emptySchema = List<DoctypeField>()
		const doctype = new Doctype('Task', emptySchema, mockWorkflow)

		expect(doctype.schema).toBe(emptySchema)
		expect(doctype.schema?.size).toBe(0)
	})

	describe('getAvailableTransitions', () => {
		it('returns transitions for a known state', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)

			const transitions = doctype.getAvailableTransitions('draft')
			expect(transitions).toHaveLength(1)
			expect(transitions[0].name).toBe('load')
			// The workflow uses object-style targets ({ target: 'pending' }), so targetState is 'unknown'
			expect(transitions[0].targetState).toBe('unknown')
		})

		it('returns multiple transitions when the state has more than one', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)

			const transitions = doctype.getAvailableTransitions('pending')
			expect(transitions).toHaveLength(2)
			const names = transitions.map(t => t.name)
			expect(names).toContain('approve')
			expect(names).toContain('reject')
			// Both use object-style targets
			transitions.forEach(t => expect(t.targetState).toBe('unknown'))
		})

		it('returns an empty array for a final state with no transitions', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)

			const transitions = doctype.getAvailableTransitions('completed')
			expect(transitions).toEqual([])
		})

		it('returns an empty array for an unknown state', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)

			const transitions = doctype.getAvailableTransitions('nonexistent')
			expect(transitions).toEqual([])
		})

		it('returns an empty array when workflow has no states', () => {
			const noStatesWorkflow: UnknownMachineConfig = {
				id: 'empty',
				initial: 'draft',
			}
			const doctype = new Doctype('Task', mockSchema, noStatesWorkflow)

			const transitions = doctype.getAvailableTransitions('draft')
			expect(transitions).toEqual([])
		})

		it('returns an empty array when workflow is undefined', () => {
			const doctype = new Doctype('Task', mockSchema, undefined as any)

			const transitions = doctype.getAvailableTransitions('draft')
			expect(transitions).toEqual([])
		})

		it('handles object-style transition targets gracefully (returns "unknown" for non-string targets)', () => {
			// When a workflow uses XState object-style targets like { target: 'X', actions: [] },
			// getAvailableTransitions cannot extract an obj string so it falls back to 'unknown'
			const objectTargetWorkflow: UnknownMachineConfig = {
				id: 'object-target',
				initial: 'idle',
				states: {
					idle: { on: { START: { target: 'running', actions: ['log'] } } },
					running: { type: 'final' },
				},
			}
			const doctype = new Doctype('Task', mockSchema, objectTargetWorkflow)

			const transitions = doctype.getAvailableTransitions('idle')
			expect(transitions).toHaveLength(1)
			expect(transitions[0].name).toBe('START')
			expect(transitions[0].targetState).toBe('unknown')
		})

		it('handles string-style transition targets correctly', () => {
			const stringTargetWorkflow: UnknownMachineConfig = {
				id: 'string-target',
				initial: 'open',
				states: {
					open: { on: { CLOSE: 'closed' } },
					closed: { type: 'final' },
				},
			}
			const doctype = new Doctype('Task', mockSchema, stringTargetWorkflow)

			const transitions = doctype.getAvailableTransitions('open')
			expect(transitions).toHaveLength(1)
			expect(transitions[0].name).toBe('CLOSE')
			expect(transitions[0].targetState).toBe('closed')
		})

		describe('WorkflowMeta format', () => {
			const workflowMeta: WorkflowMeta = {
				states: ['planning', 'review', 'approved', 'applied'],
				actions: {
					save: { label: 'Save', clientHandler: 'plan:save', allowedStates: ['planning'] },
					submit: { label: 'Submit', clientHandler: 'plan:submit', allowedStates: ['planning'], nextState: 'review' },
					approve: {
						label: 'Approve',
						clientHandler: 'plan:approve',
						allowedStates: ['review'],
						nextState: 'approved',
					},
					reject: { label: 'Reject', clientHandler: 'plan:reject', allowedStates: ['review'], nextState: 'planning' },
					apply: {
						label: 'Apply',
						clientHandler: 'plan:apply',
						allowedStates: ['planning', 'approved'],
						nextState: 'applied',
					},
					global: { label: 'Global', clientHandler: 'plan:global' },
				},
			}

			it('filters actions by allowedStates', () => {
				const doctype = new Doctype('Plan', mockSchema, workflowMeta)

				const planningTransitions = doctype.getAvailableTransitions('planning')
				expect(planningTransitions).toHaveLength(4)
				const planningNames = planningTransitions.map(t => t.name).toSorted()
				expect(planningNames).toEqual(['apply', 'global', 'save', 'submit'])

				const reviewTransitions = doctype.getAvailableTransitions('review')
				expect(reviewTransitions).toHaveLength(3)
				const reviewNames = reviewTransitions.map(t => t.name).toSorted()
				expect(reviewNames).toEqual(['approve', 'global', 'reject'])

				const approvedTransitions = doctype.getAvailableTransitions('approved')
				expect(approvedTransitions).toHaveLength(2)
				const approvedNames = approvedTransitions.map(t => t.name).toSorted()
				expect(approvedNames).toEqual(['apply', 'global'])
			})

			it('includes actions without allowedStates in all states', () => {
				const doctype = new Doctype('Plan', mockSchema, workflowMeta)

				const planningTransitions = doctype.getAvailableTransitions('planning')
				expect(planningTransitions.some(t => t.name === 'global')).toBe(true)

				const reviewTransitions = doctype.getAvailableTransitions('review')
				expect(reviewTransitions.some(t => t.name === 'global')).toBe(true)
			})

			it('returns nextState as targetState for state-transitioning actions', () => {
				const doctype = new Doctype('Plan', mockSchema, workflowMeta)

				const transitions = doctype.getAvailableTransitions('planning')
				const submit = transitions.find(t => t.name === 'submit')
				expect(submit?.targetState).toBe('review')

				const apply = transitions.find(t => t.name === 'apply')
				expect(apply?.targetState).toBe('applied')

				const reviewTransitions = doctype.getAvailableTransitions('review')
				const approve = reviewTransitions.find(t => t.name === 'approve')
				expect(approve?.targetState).toBe('approved')

				const reject = reviewTransitions.find(t => t.name === 'reject')
				expect(reject?.targetState).toBe('planning')
			})

			it('falls back to currentState as targetState when nextState is absent', () => {
				const doctype = new Doctype('Plan', mockSchema, workflowMeta)

				const transitions = doctype.getAvailableTransitions('planning')
				const save = transitions.find(t => t.name === 'save')
				expect(save?.targetState).toBe('planning')

				const globalAction = transitions.find(t => t.name === 'global')
				expect(globalAction?.targetState).toBe('planning')
			})

			it('returns empty array for state not in states list', () => {
				const doctype = new Doctype('Plan', mockSchema, workflowMeta)

				const transitions = doctype.getAvailableTransitions('unknown')
				expect(transitions).toEqual([])
			})

			it('handles empty actions', () => {
				const noActions: WorkflowMeta = { states: ['draft', 'submitted'] }
				const doctype = new Doctype('Task', mockSchema, noActions)

				expect(doctype.getAvailableTransitions('draft')).toEqual([])
			})

			describe('on a workflow that lists no states', () => {
				const actions: WorkflowMeta['actions'] = {
					save: { label: 'Save', selfTransition: true },
					delete: { label: 'Delete' },
					approve: { label: 'Approve', allowedStates: ['review'], nextState: 'approved' },
					submit: { label: 'Submit', nextState: 'review' },
					print: { label: 'Print', stateless: true },
				}
				const withoutStates: Array<[string, WorkflowMeta]> = [
					['no states key', { actions }],
					['an empty states list', { states: [], actions }],
					['states sent as null', { states: null, actions } as unknown as WorkflowMeta],
				]

				it.each(withoutStates)('offers a saved record each action its state allows, with %s', (_shape, workflow) => {
					const doctype = new Doctype('Company', mockSchema, workflow)

					expect(doctype.getAvailableTransitions('')).toEqual([
						{ name: 'save', targetState: '' },
						{ name: 'delete', targetState: '' },
						{ name: 'submit', targetState: 'review' },
					])
				})

				it.each(withoutStates)('reads the state it is given, not the empty one, with %s', (_shape, workflow) => {
					const doctype = new Doctype('Company', mockSchema, workflow)

					expect(doctype.getAvailableTransitions('review').map(transition => transition.name)).toEqual([
						'save',
						'delete',
						'approve',
						'submit',
					])
				})

				it.each(withoutStates)('offers a new record the actions that can run on it, with %s', (_shape, workflow) => {
					const doctype = new Doctype('Company', mockSchema, workflow)

					expect(doctype.getAvailableTransitions(null).map(transition => transition.name)).toEqual(['save', 'delete'])
				})

				it('still reads an XState workflow by its states, though it also carries actions', () => {
					const xstateWithActions = {
						id: 'order',
						initial: 'draft',
						states: { draft: { on: { SUBMIT: 'submitted' } }, submitted: {} },
						actions: { save: { label: 'Save', selfTransition: true } },
					}
					const doctype = new Doctype('Order', mockSchema, xstateWithActions)

					expect(doctype.getAvailableTransitions('draft')).toEqual([{ name: 'SUBMIT', targetState: 'submitted' }])
				})
			})
		})
	})

	describe('getActions', () => {
		it('returns every declared action in declaration order, whatever its kind or states', () => {
			const workflow: WorkflowMeta = {
				states: ['draft', 'submitted'],
				actions: {
					submit: { label: 'Submit', allowedStates: ['draft'], nextState: 'submitted' },
					save: { label: 'Save', selfTransition: true },
					new: { label: 'New Record', stateless: true, clientHandler: "await router.push('/doc/new')" },
				},
			}
			const doctype = new Doctype('Doc', mockSchema, workflow)

			expect(doctype.getActions()).toEqual([{ name: 'submit' }, { name: 'save' }, { name: 'new' }])
		})

		it('returns an empty array for an XState workflow, and for none', () => {
			const xstate = { id: 'w', initial: 'draft', states: { draft: { on: { SUBMIT: 'submitted' } }, submitted: {} } }

			expect(new Doctype('Doc', mockSchema, xstate as any).getActions()).toEqual([])
			expect(new Doctype('Doc', mockSchema, undefined as any).getActions()).toEqual([])
		})
	})

	describe('getAvailableCommands', () => {
		const workflowWithCommands: WorkflowMeta = {
			states: ['draft', 'submitted'],
			actions: {
				// A genuine transition — must never appear as a command.
				submit: { label: 'Submit', allowedStates: ['draft'], nextState: 'submitted' },
				// Global command (no allowedStates) — available in every state.
				print: { label: 'Print', stateless: true },
				// Scoped command — only in 'submitted'.
				archive: { label: 'Archive', stateless: true, allowedStates: ['submitted'] },
			},
		}

		it('returns stateless commands, honoring allowedStates', () => {
			const doctype = new Doctype('Doc', mockSchema, workflowWithCommands)

			expect(doctype.getAvailableCommands('draft').map(c => c.name)).toEqual(['print'])
			expect(
				doctype
					.getAvailableCommands('submitted')
					.map(c => c.name)
					.toSorted()
			).toEqual(['archive', 'print'])
		})

		it('excludes genuine transitions', () => {
			const doctype = new Doctype('Doc', mockSchema, workflowWithCommands)

			expect(doctype.getAvailableCommands('draft').some(c => c.name === 'submit')).toBe(false)
		})

		it('surfaces global commands even without a states list (commands-only doctype)', () => {
			const commandsOnly: WorkflowMeta = { actions: { print: { label: 'Print', stateless: true } } }
			const doctype = new Doctype('Report', mockSchema, commandsOnly)

			// No current state passed — a global command is still available.
			expect(doctype.getAvailableCommands().map(c => c.name)).toEqual(['print'])
			expect(doctype.getAvailableCommands('anything').map(c => c.name)).toEqual(['print'])
		})

		it('returns an empty array when there are no stateless actions', () => {
			const transitionsOnly: WorkflowMeta = {
				states: ['draft', 'submitted'],
				actions: { submit: { label: 'Submit', allowedStates: ['draft'], nextState: 'submitted' } },
			}
			const doctype = new Doctype('Doc', mockSchema, transitionsOnly)

			expect(doctype.getAvailableCommands('draft')).toEqual([])
		})

		it('returns an empty array for XState workflows (no actions map)', () => {
			const xstate = { id: 'w', initial: 'draft', states: { draft: { on: { SUBMIT: 'submitted' } }, submitted: {} } }
			const doctype = new Doctype('Doc', mockSchema, xstate as any)

			expect(doctype.getAvailableCommands('draft')).toEqual([])
		})

		it('returns an empty array when workflow is undefined', () => {
			const doctype = new Doctype('Doc', mockSchema, undefined as any)

			expect(doctype.getAvailableCommands('draft')).toEqual([])
		})

		it('getAvailableTransitions excludes stateless commands', () => {
			const doctype = new Doctype('Doc', mockSchema, workflowWithCommands)

			const draftNames = doctype.getAvailableTransitions('draft').map(t => t.name)
			expect(draftNames).toContain('submit')
			expect(draftNames).not.toContain('print')
			expect(draftNames).not.toContain('archive')
		})
	})

	// `null` is the state of a record not created yet: it lists what the server guard runs on one.
	describe('actions on a record not created yet', () => {
		const jobWorkflow: WorkflowMeta = {
			states: ['draft', 'planned', 'cancelled'],
			actions: {
				save: { label: 'Save', selfTransition: true, allowedStates: ['draft', 'planned'] },
				plan: { label: 'Plan', allowedStates: ['draft'], nextState: 'planned' },
				cancel: { label: 'Cancel', allowedStates: ['draft', 'planned'], nextState: 'cancelled' },
				reload: { label: 'Reload tasks', allowedStates: ['draft', 'planned'] },
				import: { label: 'Import' },
				help: { label: 'Help', stateless: true },
				print: { label: 'Print', stateless: true, allowedStates: ['planned'] },
				// The shape of the docs app's order Save: a stateless self-transition limited to states.
				quickSave: { label: 'Quick save', stateless: true, selfTransition: true, allowedStates: ['draft'] },
			},
		}

		it('lists only the self-transition and the action that reads no state, and neither moves it', () => {
			const doctype = new Doctype('Job', mockSchema, jobWorkflow)

			expect(doctype.getAvailableTransitions(null)).toEqual([
				{ name: 'save', targetState: '' },
				{ name: 'import', targetState: '' },
			])
		})

		it('lists a command not limited to states, and a stateless self-transition even though it is', () => {
			const doctype = new Doctype('Job', mockSchema, jobWorkflow)

			expect(doctype.getAvailableCommands(null).map(command => command.name)).toEqual(['help', 'quickSave'])
		})

		it('lists no XState transition, which declares none of what the rule reads', () => {
			const xstate = { id: 'w', initial: 'draft', states: { draft: { on: { SUBMIT: 'submitted' } }, submitted: {} } }
			const doctype = new Doctype('Doc', mockSchema, xstate as any)

			expect(doctype.getAvailableTransitions(null)).toEqual([])
		})
	})

	describe('getTriggers', () => {
		it('returns the workflow triggers map', () => {
			const workflowWithTriggers: WorkflowMeta = {
				states: ['draft'],
				triggers: {
					dateOrder: {
						on: ['start_date', 'end_date'],
						clientHandler: "if (record.end_date < record.start_date) setError('end_date', 'End before start')",
					},
				},
			}
			const doctype = new Doctype('Booking', mockSchema, workflowWithTriggers)

			expect(doctype.getTriggers()).toEqual(workflowWithTriggers.triggers)
		})

		it('returns undefined when the workflow declares no triggers', () => {
			const noTriggers: WorkflowMeta = { states: ['draft'], actions: {} }
			const doctype = new Doctype('Doc', mockSchema, noTriggers)

			expect(doctype.getTriggers()).toBeUndefined()
		})

		it('returns undefined when workflow is undefined', () => {
			const doctype = new Doctype('Doc', mockSchema, undefined as any)

			expect(doctype.getTriggers()).toBeUndefined()
		})
	})

	describe('fromObject', () => {
		it('creates Doctype from obj object with all fields', () => {
			const obj = {
				name: 'Plan',
				fields: [
					{ kind: 'field', fieldname: 'title', label: 'Title' },
					{ kind: 'field', fieldname: 'status', label: 'Status' },
				] as DoctypeField[],
				workflow: {
					id: 'plan',
					initial: 'draft',
					states: { draft: {}, submitted: {} },
				},
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.doctype).toBe('Plan')
			expect(doctype.name).toBe('Plan')
			expect(doctype.schema?.size).toBe(2)
			expect(doctype.schema?.first()?.fieldname).toBe('title')
			expect((doctype.workflow as UnknownMachineConfig)?.id).toBe('plan')
		})

		it('creates Doctype from obj object with minimal fields', () => {
			const obj = {
				name: 'Task',
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.doctype).toBe('Task')
			expect(doctype.schema?.size).toBe(0)
			expect(doctype.workflow).toBeUndefined()
		})

		it('creates Doctype from obj object with empty fields', () => {
			const obj = {
				name: 'Empty',
				fields: [],
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.doctype).toBe('Empty')
			expect(doctype.schema?.size).toBe(0)
		})

		it('handles undefined fields gracefully', () => {
			const obj = {
				name: 'NoFields',
				fields: undefined,
				workflow: { id: 'test', initial: 'start', states: { start: {} } },
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.doctype).toBe('NoFields')
			expect(doctype.schema?.size).toBe(0)
			expect((doctype.workflow as UnknownMachineConfig)?.id).toBe('test')
		})

		it('preserves workflow configuration', () => {
			const obj = {
				name: 'Workflow',
				workflow: {
					id: 'approval',
					initial: 'draft',
					states: {
						draft: { on: { SUBMIT: 'pending' } },
						pending: { on: { APPROVE: 'approved', REJECT: 'draft' } },
						approved: { type: 'final' as const },
					},
				},
			}

			const doctype = Doctype.fromObject(obj)

			expect((doctype.workflow as UnknownMachineConfig)?.id).toBe('approval')
			expect((doctype.workflow as UnknownMachineConfig)?.initial).toBe('draft')
			// String-style target: 'SUBMIT: 'pending'' extracts targetState correctly
			expect(doctype.getAvailableTransitions('draft')).toEqual([{ name: 'SUBMIT', targetState: 'pending' }])
		})

		it('accepts WorkflowMeta format for workflow', () => {
			const obj = {
				name: 'Plan',
				workflow: {
					states: ['draft', 'submitted', 'approved'],
					actions: {
						submit: { label: 'Submit', clientHandler: 'plan:submit', allowedStates: ['draft'] },
						approve: { label: 'Approve', clientHandler: 'plan:approve', allowedStates: ['submitted'] },
					},
				} as WorkflowMeta,
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.workflow).toBeDefined()
			expect(Array.isArray(doctype.workflow?.states)).toBe(true)

			const draftTransitions = doctype.getAvailableTransitions('draft')
			expect(draftTransitions).toHaveLength(1)
			expect(draftTransitions[0].name).toBe('submit')

			const submittedTransitions = doctype.getAvailableTransitions('submitted')
			expect(submittedTransitions).toHaveLength(1)
			expect(submittedTransitions[0].name).toBe('approve')
		})

		it('accepts XState UnknownMachineConfig format for workflow', () => {
			const obj = {
				name: 'Task',
				workflow: {
					id: 'task',
					initial: 'todo',
					states: {
						todo: { on: { START: 'in_progress' } },
						in_progress: { on: { COMPLETE: 'done' } },
						done: { type: 'final' as const },
					},
				} as UnknownMachineConfig,
			}

			const doctype = Doctype.fromObject(obj)

			expect(doctype.workflow).toBeDefined()
			expect(typeof (doctype.workflow as UnknownMachineConfig).states).toBe('object')
			expect(doctype.getAvailableTransitions('todo')).toEqual([{ name: 'START', targetState: 'in_progress' }])
		})
	})

	describe('getSchemaArray', () => {
		it('returns empty array when schema is undefined', () => {
			const doctype = new Doctype('Task', undefined, mockWorkflow)
			expect(doctype.getSchemaArray()).toEqual([])
		})

		it('returns empty array when schema is empty List', () => {
			const emptySchema = List<DoctypeField>()
			const doctype = new Doctype('Task', emptySchema, mockWorkflow)

			expect(doctype.getSchemaArray()).toEqual([])
		})

		it('converts Immutable.List to array', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)
			const schemaArray = doctype.getSchemaArray()

			expect(Array.isArray(schemaArray)).toBe(true)
			expect(schemaArray).toHaveLength(2)
			expect(schemaArray[0].fieldname).toBe('title')
		})

		it('works with Doctype.fromObject() result', () => {
			const obj = {
				name: 'Plan',
				fields: [
					{ kind: 'field', fieldname: 'title', label: 'Title' },
					{ kind: 'field', fieldname: 'status', label: 'Status' },
				] as DoctypeField[],
			}

			const doctype = Doctype.fromObject(obj)
			const schemaArray = doctype.getSchemaArray()

			expect(Array.isArray(schemaArray)).toBe(true)
			expect(schemaArray).toHaveLength(2)
			expect(schemaArray[0].fieldname).toBe('title')
		})
	})

	describe('recordIdField', () => {
		it('is the declared primary key', () => {
			const doctype = doctypeWithFields([
				{ kind: 'field', fieldname: 'uomName', component: 'ATextInput', primaryKey: true },
				{ kind: 'field', fieldname: 'id', component: 'ATextInput' },
			])
			expect(doctype.recordIdField).toBe('uomName')
		})

		it('falls back to id when nothing is declared', () => {
			const doctype = doctypeWithFields([{ kind: 'field', fieldname: 'id', component: 'ATextInput' }])
			expect(doctype.recordIdField).toBe('id')
		})

		it('falls back to id when the doctype has no schema at all', () => {
			expect(new Doctype('Task', undefined as any, mockWorkflow).recordIdField).toBe('id')
		})

		it('names the field getRecordId reads, so a caller can tell a stated identity from a fallback', () => {
			// The pair is the point: `getRecordId` answers `id` whether or not the declared key was
			// present, so anything deciding whether a *response* settled on an identity has to check
			// the field itself. A natural-keyed record that omits its key resolves to the surrogate.
			const doctype = doctypeWithFields([
				{ kind: 'field', fieldname: 'uomName', component: 'ATextInput', primaryKey: true },
				{ kind: 'field', fieldname: 'id', component: 'ATextInput' },
			])
			const partial = { id: '7' }

			expect(doctype.getRecordId(partial)).toBe('7')
			expect(partial[doctype.recordIdField as keyof typeof partial]).toBeUndefined()
			expect(doctype.getRecordId({ uomName: 'Kilogram', id: '7' })).toBe('Kilogram')
		})
	})

	describe('getActionMeta', () => {
		it('returns action metadata from WorkflowMeta format', () => {
			const workflowMeta: WorkflowMeta = {
				states: ['draft', 'submitted'],
				actions: {
					submit: {
						label: 'Submit for Review',
						clientHandler: 'plan:submit',
						requiredFields: ['title', 'description'],
						allowedStates: ['draft'],
					},
				},
			}
			const doctype = new Doctype('Plan', mockSchema, workflowMeta)

			const meta = doctype.getActionMeta('submit')
			expect(meta).toEqual({
				label: 'Submit for Review',
				clientHandler: 'plan:submit',
				requiredFields: ['title', 'description'],
				allowedStates: ['draft'],
			})
		})

		it('returns undefined for unknown action', () => {
			const workflowMeta: WorkflowMeta = {
				states: ['draft'],
				actions: { submit: { label: 'Submit', clientHandler: 'submit' } },
			}
			const doctype = new Doctype('Plan', mockSchema, workflowMeta)

			expect(doctype.getActionMeta('unknown')).toBeUndefined()
		})

		it('returns undefined for XState format workflow', () => {
			const doctype = new Doctype('Task', mockSchema, mockWorkflow)

			expect(doctype.getActionMeta('load')).toBeUndefined()
		})

		it('returns undefined when workflow is undefined', () => {
			const doctype = new Doctype('Task', mockSchema, undefined)

			expect(doctype.getActionMeta('submit')).toBeUndefined()
		})

		it('returns undefined when workflow has no actions', () => {
			const workflowMeta: WorkflowMeta = { states: ['draft'] }
			const doctype = new Doctype('Task', mockSchema, workflowMeta)

			expect(doctype.getActionMeta('submit')).toBeUndefined()
		})
	})
})
