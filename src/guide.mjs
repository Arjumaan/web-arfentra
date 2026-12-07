export const guides = {
  home: {
    title:'Follow the work from intake to resolution',
    intro:'A single workflow can span an inbox, a spreadsheet, an ERP and a person. Arfentra brings those handoffs into one process so the next step is visible to everyone who needs it.',
    steps:[
      ['Receive','Collect incoming orders, documents and customer requests from the channels a team already uses.'],
      ['Understand','Read the context, extract the relevant fields and check them against existing business records.'],
      ['Coordinate','Update the right systems, notify the responsible team and route higher-impact actions for review.'],
      ['Follow through','Track exceptions and return a record of what happened for reporting, support and improvement.']
    ],
    groups:[
      ['Logistics','Turn dispatch updates, shipment milestones and proof of delivery into shared operational records.'],
      ['Hospitality','Connect room and table reservations, guest requests and staff updates throughout a shift.'],
      ['Restaurants','Coordinate pre-orders, kitchen timing and table requests from arrival through billing.'],
      ['Enterprise','Connect approval, finance, sales and internal support workflows to the systems that own the data.']
    ],
    groupTitle:'Where the work happens'
  },
  services:{
    title:'What a service engagement covers',
    intro:'We start with a specific bottleneck and follow it from the event that starts the work through the final outcome. Together, we define the systems involved, who reviews exceptions and how to tell whether the change is working.',
    steps:[
      ['Discovery','Map the current workflow, interview the people who operate it and collect representative examples.'],
      ['Scope','Agree on integrations, expected outputs, human review points, deployment milestones and acceptance criteria.'],
      ['Pilot','Run real scenarios with a small group, compare results with the existing process and tune exception handling.'],
      ['Rollout','Document ownership and support, track the agreed measures and expand once the pilot is ready.']
    ],
    groups:[
      ['Start with AI Agentic Automation','Best suited to workflows where documents, natural language or changing conditions affect the next action.'],
      ['Start with the Business Automation Suite','Best suited to linking repeatable work across several teams, such as approvals, sales follow-up and finance.'],
      ['Start with Enterprise IT & Engineering','Best suited to building, replacing or integrating systems that your teams and customers depend on.']
    ],
    groupTitle:'Choose a starting point'
  },
  products:{
    title:'From a product walkthrough to rollout',
    intro:'Each platform supports a different job. A walkthrough covers the people using it, their day-to-day workflow and the integrations needed to make it fit.',
    steps:[
      ['Choose a platform','Use CT for learning and career development, Book Your Food for advance dining, or Dine Mate for service at the table.'],
      ['Bring a real scenario','Share a learner journey, an example reservation, or a guest service request so the walkthrough can follow your workflow.'],
      ['Plan the rollout','Identify pilot users or locations, review existing tools and decide what to measure before expanding.']
    ],
    groups:[
      ['Schools and institutions','Discuss learner access, staff and parent views, curriculum milestones and project-based skill progression.'],
      ['Restaurants and venue groups','Discuss menus, bookings, kitchen prep, staff roles and how the two dining products can fit different parts of the guest journey.']
    ],
    groupTitle:'Who should join the walkthrough'
  },
  'ai-agents':{
    title:'How an AI agent handles a workflow',
    intro:'Define the triggers, sources, permitted actions and review rules for each agent. The workflow can read changing inputs while keeping the responsibility for business decisions visible.',
    steps:[
      ['Capture','Read an email, form, PDF or chat message and identify what the sender is asking for.'],
      ['Check','Validate extracted values against the business record. Flag missing fields, mismatches or unfamiliar requests.'],
      ['Act','Update the connected system, prepare a response or ask the assigned owner to approve the next step.'],
      ['Record','Keep a record of the event, the action and the resolution so teams can review outcomes.']
    ],
    groups:[
      ['Supplier invoice intake','Read line items and vendor details, match to a purchase record and route discrepancies to finance.'],
      ['Customer support','Read a service request in context, check status and hand off issues that require a person.'],
      ['Shipment exceptions','Combine dispatch and tracking updates to surface a delayed shipment with its latest known status.']
    ],
    groupTitle:'Example workflows'
  },
  'business-automation':{
    title:'Connect work across teams',
    intro:'Choose modules around an end-to-end process. Each module can share inputs and outcomes with the next, so teams can see where a request stands without chasing updates.',
    steps:[
      ['Map inputs and approvals','Identify where requests arrive, which information is needed and who decides what happens next.'],
      ['Connect records','Agree which system owns each field and how updates flow between CRM, ERP, messaging and reporting.'],
      ['Test exception paths','Exercise missing data, failed updates, duplicate documents, rejected approvals and escalations.'],
      ['Review outcomes','Compare turnaround time, manual steps, exception volumes and reporting accuracy with the pre-pilot baseline.']
    ],
    groups:[
      ['Purchase to payment','Combine workflow approvals, document entry and finance workflows to move a purchase request from intake to settlement.'],
      ['Lead to follow-up','Connect lead capture, CRM updates and customer messaging so the right team sees the request quickly.'],
      ['Dispatch to proof of delivery','Combine dispatch assignments, tracking updates and exception alerts, then feed completed delivery records into reporting.']
    ],
    groupTitle:'Common module combinations'
  },
  'enterprise-it':{
    title:'From architecture to long-term support',
    intro:'An engagement can cover a new application or a specific part of an existing system. Scope the engineering work around the operational problem, the current architecture and how your team plans to run it.',
    steps:[
      ['Assess','Review current software, infrastructure, data flows and operational constraints.'],
      ['Design','Specify components, contracts, deployment targets, accessibility and testing expectations.'],
      ['Build and verify','Deliver in milestones, validate integrations and run performance, functional and security checks defined in the scope.'],
      ['Operate','Plan deployment, monitoring, documentation, issue ownership and support around the systems that go live.']
    ],
    groups:[
      ['Modernization','Move critical workflows to maintainable web or mobile surfaces while preserving the records and integrations they rely on.'],
      ['System integration','Build reliable connections between existing systems and design a path for retries and exceptions.'],
      ['Delivery and reliability','Improve deployment consistency, automated checks, day-to-day monitoring and incident handoff.']
    ],
    groupTitle:'Typical engagements'
  },
  ct:{
    title:'A learning record that grows with the learner',
    intro:'CT connects progress, projects and skills over time. Institutions can use the platform to discuss what a learner has achieved, where they need support and which steps are available next.',
    steps:[
      ['Build the profile','Capture milestones, project work and verified records in a single learner profile.'],
      ['Review progress','Use role-specific views for learners, families, educators and institutional teams.'],
      ['Explore pathways','Use the AI career and skill compass to explore possible directions and identify skills worth developing.'],
      ['Demonstrate skills','Connect practical projects, internships or capstones to milestones that can be reviewed over time.']
    ],
    groups:[
      ['Early childhood and primary','Record foundations in literacy, creative exploration and developmental milestones.'],
      ['Middle and secondary school','Track STEM projects, analytical work and coding foundations, then support subject and stream choices.'],
      ['Higher secondary and undergraduate','Follow entrance preparation, vocational skills, internships and capstone projects.'],
      ['Postgraduate and industry','Track continued learning, applied AI, professional projects and career milestones.']
    ],
    groupTitle:'Across the education lifecycle'
  },
  'book-your-food':{
    title:'From reservation to a meal ready for arrival',
    intro:'Advance ordering gives restaurants more context about each reservation. Diners can share their preferences before the visit while teams coordinate tables, orders and kitchen prep.',
    steps:[
      ['Discover','Review the venue and available menu options before the visit.'],
      ['Reserve','Choose a date, preferred arrival window and party size.'],
      ['Pre-order','Select dishes or add preferences so staff can plan for the table.'],
      ['Coordinate arrival','The venue aligns preparation with arrivals and shares updates when reservation or order details change.']
    ],
    groups:[
      ['For diners','Reserve and browse in one journey, communicate meal choices and review the visit details before arriving.'],
      ['For restaurant teams','Review incoming reservations, plan prep against arrival windows and coordinate changes between the host and kitchen.'],
      ['For venue partners','Discuss menu and table setup, booking rules, operating hours and commercial terms during onboarding.']
    ],
    groupTitle:'What each team sees'
  },
  'dine-mate':{
    title:'What changes once guests sit down',
    intro:'Dine Mate connects a physical table to its digital menu, orders and service requests, so staff can see which table needs attention and why.',
    steps:[
      ['Scan','A guest scans the table QR code to open the menu for that table.'],
      ['Order','Guests browse and add dishes. Orders go to the relevant team with the table context attached.'],
      ['Request service','Guests can ask for water, cutlery or staff assistance while teams see requests organised by table.'],
      ['Close the table','Guests request the bill. Discuss split billing and payment integrations as part of the venue rollout.']
    ],
    groups:[
      ['Guests','Browse menus or make a service request from the table.'],
      ['Front-of-house','See active requests by table and identify what needs attention during a busy shift.'],
      ['Kitchen','Use the order details and table context to coordinate with front-of-house.']
    ],
    groupTitle:'One table, three views'
  },
  pricing:{
    title:'What goes into your written quote',
    intro:'The final price reflects the number of workflows and systems, the complexity of exceptions and the level of rollout or ongoing support. A written quote identifies those choices before work starts.',
    steps:[
      ['Define the problem','Share the workflow, users, existing tools and a representative example.'],
      ['Agree the deliverables','Confirm the integrations, acceptance criteria, testing and expected rollout.'],
      ['Review milestones','Agree when the work will be verified and which payment milestones apply.']
    ],
    groups:[
      ['Single workflow','A pilot is suitable when a discrete process can be designed and checked with one team.'],
      ['Multi-team rollout','Choose a suite quote when the work needs handoffs and shared data across several departments.'],
      ['Enterprise deployment','Request an enterprise scope for multiple sites, complex access or system dependencies, and defined operating support.']
    ],
    groupTitle:'How to read the tiers'
  },
  billing:{
    title:'From quote to invoice',
    intro:'Use the project quote or invoice reference to give the billing team enough context to find the right engagement.',
    steps:[
      ['Confirm scope','Review the written quote and agree the named billing contact and payment schedule.'],
      ['Share the reference','Include the quote or invoice number when requesting a document, receipt or update.'],
      ['Review the reply','The billing team can confirm details and respond with the relevant documentation.']
    ],
    groups:[
      ['GST invoice','Select the GST invoice request type and include the quote or invoice reference and the organisation name.'],
      ['Receipt or payment milestone','Include enough context to identify the payment or milestone. Use the agreement as the reference for due dates.'],
      ['Correct an invoice','Identify the existing invoice and explain which billing details need updating.']
    ],
    groupTitle:'Find the right request type'
  },
  about:{
    title:'How Arfentra approaches the work',
    intro:'Arfentra works at the point where software, people and operating processes meet. The company brings AI automation, product platforms and enterprise engineering into the same conversation so customers can choose an approach that fits their operations.',
    steps:[
      ['Understand the frontline','Start with the team doing the work and the systems it uses daily.'],
      ['Define the handoffs','Identify data ownership, human decisions, exceptions and the outcome each system needs to record.'],
      ['Deliver against a scope','Document what will be built, how delivery will be checked and how the team can get support.']
    ],
    groups:[
      ['Workflow design','Map the current process and decide where automation can reduce manual handling.'],
      ['Product and engineering','Build or connect the applications needed for the workflow and the organisation.'],
      ['Commercial execution','Keep scope, delivery milestones and formal billing visible throughout the engagement.']
    ],
    groupTitle:'What we bring to an engagement'
  },
  booking:{
    title:'What to bring to your consultation',
    intro:'Pick one workflow the team would benefit from improving. A specific example of how it starts, who handles it and where it slows down helps frame the discussion.',
    steps:[
      ['Before the call','List the main tools, teams and handoffs. Bring a sample scenario with customer or confidential data removed.'],
      ['During the call','Walk through the process, including exceptions. We can discuss what a pilot, product walkthrough or engineering engagement would cover.'],
      ['After the call','The next step may be a deeper technical review or a written scope with milestones and indicative costs.']
    ],
    groups:[],
    groupTitle:''
  }
};
