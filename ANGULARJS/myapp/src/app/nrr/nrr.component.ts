import { Component } from '@angular/core';

@Component({
  selector: 'app-nrr',
  standalone: true,
  imports: [],
  templateUrl: './nrr.component.html',
  styleUrl: './nrr.component.css'
})
export class NrrComponent {
  name: string = 'nrr';
  course:string = 'B.Tech in Computer Science and Engineering';
}
