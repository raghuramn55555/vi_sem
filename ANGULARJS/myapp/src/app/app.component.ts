import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NrrComponent } from "./nrr/nrr.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NrrComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'myapp';
}
