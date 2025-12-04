import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee';
import { Employee } from '../../models/employee.model';
import { SalaryFormatPipe } from '../../pipes/salary-format.pipe';
import { FilterPipe } from '../../pipes/filter.pipe';
import { HighlightDirective } from '../../directives/highlight.directive';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule, 
    SalaryFormatPipe, 
    // FilterPipe,
    HighlightDirective
  ],
  templateUrl: './employee-list.html',
  styleUrls: ['./employee-list.scss']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  searchText: string = '';
  sortColumn: string = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(private employeeService: EmployeeService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe(employees => {
      this.employees = employees;
      this.filteredEmployees = employees;
    });
  }

  deleteEmployee(id: number): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(id).subscribe(() => {
        this.loadEmployees();
        alert('Employee deleted successfully!');
      });
    }
  }

sortBy(column: string): void {
  // Check if the same column is clicked for sorting
  if (this.sortColumn === column) {
    // Toggle the sort direction between ascending and descending
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    // If a different column is clicked, set it to sort by
    this.sortColumn = column;
    this.sortDirection = 'asc'; // Default to ascending
  }

  // Sort the employees based on the current column and direction
  this.filteredEmployees.sort((a, b) => {
    const valueA = a[column as keyof Employee];
    const valueB = b[column as keyof Employee];

    // Check if the values are undefined
    if (valueA === undefined && valueB === undefined) {
      return 0; // Both are undefined, consider equal
    }
    if (valueA === undefined) {
      return this.sortDirection === 'asc' ? -1 : 1; // Treat undefined as lesser
    }
    if (valueB === undefined) {
      return this.sortDirection === 'asc' ? 1 : -1; // Treat undefined as greater
    }

    // Normalize string values for case-insensitive comparison
    const normalizedA = typeof valueA === 'string' ? valueA.toLowerCase() : valueA;
    const normalizedB = typeof valueB === 'string' ? valueB.toLowerCase() : valueB;

    // Compare values based on sort direction
    if (normalizedA < normalizedB) {
      return this.sortDirection === 'asc' ? -1 : 1; // Ascending or descending
    }
    if (normalizedA > normalizedB) {
      return this.sortDirection === 'asc' ? 1 : -1; // Ascending or descending
    }

    // Values are equal
    return 0;
  });
}


  onSearch(): void {
    if (this.searchText.trim()) {
      this.filteredEmployees = this.employees.filter(emp =>
        emp.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
        emp.department.toLowerCase().includes(this.searchText.toLowerCase()) ||
        emp.location.toLowerCase().includes(this.searchText.toLowerCase())
      );
    } else {
      this.filteredEmployees = this.employees;
    }
  }
}