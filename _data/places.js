// Every place the collection lives. The collection page's place filters and every
// artwork page read from this one list. "open: true" means visitors can see the work
// any time, free. "address" is used on artwork pages when it is known.
export default {
  marjorie:{name:"Marjorie Park", city:"greenwood", address:"6331 S. Fiddler's Green Circle, Greenwood Village, CO 80111", open:false, info:"Open for events, scheduled tours and SCFD Free Days, and to members by appointment.", link:["/visit/#marjorie-park","Plan a park visit"]},
  plaza:{name:"Greenwood Plaza and Westlands Park", city:"greenwood", open:true, info:"In public spaces around Fiddler's Green Circle, open 24/7. Westlands Park (5701 S. Quebec St.) is open dawn to dusk.", link:["https://moaonline.org/tours/","Walking tour map"]},
  fiddlers:{name:"Fiddler's Green Amphitheatre", city:"greenwood", open:false, info:"Murals and installations at the amphitheatre, 6350 Greenwood Plaza Blvd.", link:["https://moaonline.org/fiddlers-green/","About the amphitheatre"]},
  madden:{name:"Madden Gallery", city:"greenwood", open:false, info:"Inside Palazzo Verdi. Tuesday to Friday, 10am to 4pm, free.", link:["/visit/#madden-gallery","Gallery details"]},
  englewood:{name:"Englewood", city:"englewood", open:true, info:"Around the Englewood Civic Center and South Broadway, open 24/7. A few pieces are indoors at the Civic Center, open during building hours.", link:["https://moaonline.org/tours/","Walking tour map"]}
};
