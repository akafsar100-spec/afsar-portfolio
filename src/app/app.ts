import { Component, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';

interface Skill {
  name: string;
  category: 'frontend' | 'backend' | 'tools';
  description: string;
}

interface Project {
  title: string;
  description: string;
  category: 'angular' | 'python-fullstack';
  technologies: string[];
  image: string;
  status: string;
  demoUrl?: string;
  githubUrl?: string;
  featured: boolean;
}

interface Experience {
  role: string;
  company: string;
  period: string;
  description: string[];
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Mobile Navigation State
  readonly mobileMenuOpen = signal(false);

  // Filter States
  readonly selectedSkillCategory = signal<'all' | 'frontend' | 'backend' | 'tools'>('all');
  readonly selectedProjectCategory = signal<'all' | 'angular' | 'python-fullstack'>('all');

  // Contact Form States
  readonly formName = signal('');
  readonly formEmail = signal('');
  readonly formSubject = signal('');
  readonly formMessage = signal('');
  readonly formStatus = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // Skills Collection
  readonly skills = signal<Skill[]>([
    // Frontend Development
    { name: 'Angular', category: 'frontend', description: 'Trained in building single-page applications, utilizing components, routing, and dynamic data binding.' },
    { name: 'TypeScript', category: 'frontend', description: 'Used for writing strongly-typed, clean, and maintainable application logic during projects.' },
    { name: 'JavaScript', category: 'frontend', description: 'Hands-on practice with DOM manipulation, ES6+ features, and asynchronous JavaScript operations.' },
    { name: 'HTML5', category: 'frontend', description: 'Creating semantic, accessible structures for portfolio and practice web pages.' },
    { name: 'CSS3', category: 'frontend', description: 'Designing stylish page layouts using Flexbox, CSS Grid, custom variables, and responsive design principles.' },
    { name: 'Responsive Web UI', category: 'frontend', description: 'Designing fluid grid structures and media queries to ensure compatibility across mobile, tablet, and desktop views.' },
    
    // Backend Development
    { name: 'Python', category: 'backend', description: 'Learned core concepts, scripting, data structures, and object-oriented programming during internship training.' },
    { name: 'FastAPI', category: 'backend', description: 'Built lightweight, fast API endpoints, handling requests/responses, and auto-documenting APIs with Swagger UI.' },
    { name: 'RESTful API Engineering', category: 'backend', description: 'Designed standard HTTP method routes (GET, POST, PUT, DELETE) and parsed JSON payloads for client-server communication.' },
    
    // Database Management
    { name: 'MongoDB', category: 'backend', description: 'Hands-on experience storing and querying document-based JSON-like data structures in web projects.' },
    { name: 'NoSQL Architecture', category: 'backend', description: 'Understanding of document models, schema-less design, indexing, and basic aggregation frameworks.' },
    
    // Tools & Frameworks
    { name: 'Git', category: 'tools', description: 'Using basic commands like commit, push, pull, branch, and merge to manage source code history.' },
    { name: 'GitHub', category: 'tools', description: 'Hosting code repositories, collaborating on projects, and using GitHub Pages for deployment.' },
    { name: 'Postman', category: 'tools', description: 'Testing RESTful API endpoints, passing query parameters, and validating JSON responses.' },
    { name: 'Software Development Lifecycle (SDLC)', category: 'tools', description: 'Learned stages of development from requirements analysis to deployment and maintenance under Scrum frameworks.' }
  ]);

  // Projects Collection
  readonly projects = signal<Project[]>([
    {
      title: 'Library Management System',
      description: 'A web-based library management application that allows users to manage books, track availability, and organize library records through a clean and responsive interface.',
      category: 'angular',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3'],
      image: '/library-management.png',
      status: 'Completed',
      demoUrl: 'https://library-management-roan-delta.vercel.app/login',
      githubUrl: 'https://github.com/akafsar100-spec/library-management-system',
      featured: false
    },
    {
      title: 'Hospital Management System',
      description: 'A hospital management platform for managing patient records, appointments, and healthcare operations with a modern frontend and scalable backend architecture.',
      category: 'python-fullstack',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'Python', 'FastAPI', 'MongoDB'],
      image: '/hospital-homepage.png',
      status: '70% Completed',
      demoUrl: '',
      githubUrl: 'https://github.com/akafsar100-spec/hospital-management-system',
      featured: false
    }
  ]);

  // Professional Experience
  readonly experiences = signal<Experience[]>([
    {
      role: 'Python Full Stack Intern',
      company: 'MAZZ Computer Education',
      period: 'Feb 2026 – May 2026',
      description: [
        'Learned end-to-end full-stack web application development using Angular, Python, FastAPI, and MongoDB.',
        'Developed responsive user interfaces, dashboards, and settings modules using Angular, HTML, CSS, and TypeScript.',
        'Built and integrated backend REST APIs using Python and FastAPI.',
        'Connected frontend applications with MongoDB databases for data storage and retrieval.',
        'Worked on a Hospital Management System project and gained hands-on experience in frontend, backend, and database integration.',
        'Learned routing, forms, validation, CRUD operations, API testing with Postman, and version control using Git and GitHub.'
      ]
    }
  ]);

  // Reactive Computed Filters
  readonly filteredSkills = computed(() => {
    const category = this.selectedSkillCategory();
    if (category === 'all') return this.skills();
    return this.skills().filter(s => s.category === category);
  });

  readonly filteredProjects = computed(() => {
    const category = this.selectedProjectCategory();
    if (category === 'all') return this.projects();
    return this.projects().filter(p => p.category === category);
  });

  // Action Methods
  toggleMobileMenu() {
    this.mobileMenuOpen.update(val => !val);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  setSkillCategory(category: 'all' | 'frontend' | 'backend' | 'tools') {
    this.selectedSkillCategory.set(category);
  }

  setProjectCategory(category: 'all' | 'angular' | 'python-fullstack') {
    this.selectedProjectCategory.set(category);
  }

  handleSubmit() {
    const name = this.formName().trim();
    const email = this.formEmail().trim();
    const subject = this.formSubject().trim();
    const message = this.formMessage().trim();

    // Field Validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (
      name.length < 2 ||
      !emailRegex.test(email) ||
      subject.length < 3 ||
      message.length < 10
    ) {
      this.formStatus.set('error');
      return;
    }

    this.formStatus.set('submitting');

    const templateParams = {
      name: name,
      email: email,
      subject: subject,
      message: message,
      from_name: name,
      from_email: email,
      to_email: 'akafsar100@gmail.com'
    };

    emailjs.send('service_2x2amcr', 'template_n3tin54', templateParams, {
      publicKey: 'F2nunKimnXhyEsq2y'
    })
    .then(() => {
      this.formStatus.set('success');
      // Clear fields
      this.formName.set('');
      this.formEmail.set('');
      this.formSubject.set('');
      this.formMessage.set('');
      
      // Reset after success message duration
      setTimeout(() => {
        this.formStatus.set('idle');
      }, 5000);
    })
    .catch((error) => {
      console.error('EmailJS Error:', error);
      this.formStatus.set('error');
    });
  }
}
